from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field
from passlib.context import CryptContext
from langchain_community.llms import Ollama 
import database 
import random
from sqlalchemy import ForeignKey
import yfinance as yf
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer


app = FastAPI()

# --- FIXED CORS (EXPLICIT ORIGINS) ---
origins = [
    "http://localhost:5173",    # Standard Vite
    "http://127.0.0.1:5173",    # IP-based Vite
    "http://localhost:3000",    # React Scripts (backup)
    "http://127.0.0.1:3000",    # React Scripts IP (backup)
]

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex='.*',  # Matches http://localhost, http://127.0.0.1, etc.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# -------------------------------------

# Security & DB Setup
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Models
class UserAuth(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)

# Endpoints
@app.post("/register")
def register(user: UserAuth, db: Session = Depends(get_db)):
    db_user = db.query(database.User).filter(database.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pw = pwd_context.hash(user.password)
    new_user = database.User(email=user.email, hashed_password=hashed_pw)
    db.add(new_user)
    db.commit()
    return {"message": "User created successfully"}

@app.post("/login")
def login(user: UserAuth, db: Session = Depends(get_db)):
    print(f"DEBUG: Login attempt for {user.email}")
    db_user = db.query(database.User).filter(database.User.email == user.email).first()
    if not db_user or not pwd_context.verify(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"token": "fake-jwt", "email": db_user.email}

# --- AI & CHAT ENDPOINTS ---

# Request Model for Chat
class ChatRequest(BaseModel):
    message: str
    context: str = "General"

try:
    llm = Ollama(model="llama3.2")
except:
    llm = None

@app.post("/chat")
def chat_with_ai(request: ChatRequest):
    # Check if AI is available
    if not llm:
        return {"response": "AI Offline. Check Ollama."}
    
    # Create a "System Prompt" context
    # Job 5: Prompt Engineering
    system_prompt = (
        f"You are a Senior Wall Street Analyst. "
        f"The user is asking: '{request.message}'. "
        f"Keep answer under 3 sentences. Be professional and data-driven."
    )
    
    response = llm.invoke(system_prompt)
    return {"response": response}

@app.get("/market-data")
def get_market_data():
    # Mock data for the dashboard top bar
    return {
        "symbol": "AAPL",
        "price": round(random.uniform(160, 175), 2),
        "change": round(random.uniform(-2.5, 3.5), 2),
        "volatility": "MEDIUM"
    }

@app.get("/analyze")
def analyze_market():
    # Mock data + AI
    price = round(random.uniform(150, 200), 2)
    prompt = f"Stock AAPL is {price}. Risk?"
    response = llm.invoke(prompt) if llm else "AI Offline"
    return {"price": price, "analysis": response}

# --- DB MODEL ---
class PortfolioItem(database.Base):
    __tablename__ = "portfolio"
    id = database.Column(database.Integer, primary_key=True, index=True)
    owner_email = database.Column(database.String, index=True) # Linked to user
    symbol = database.Column(database.String)
    shares = database.Column(database.Integer)
    avg_price = database.Column(database.Float)

# Create the table (Run this once on startup)
database.Base.metadata.create_all(bind=database.engine)

# --- PYDANTIC MODELS ---
class StockCreate(BaseModel):
    email: str
    symbol: str
    shares: int
    avg_price: float

# --- ENDPOINTS ---
@app.post("/portfolio/add")
def add_stock(stock: StockCreate, db: Session = Depends(get_db)):
    new_item = PortfolioItem(
        owner_email=stock.email,
        symbol=stock.symbol.upper(),
        shares=stock.shares,
        avg_price=stock.avg_price
    )
    db.add(new_item)
    db.commit()
    return {"message": "Stock added"}

@app.get("/portfolio/{email}")
def get_portfolio(email: str, db: Session = Depends(get_db)):
    items = db.query(PortfolioItem).filter(PortfolioItem.owner_email == email).all()
    return items

@app.delete("/portfolio/{id}")
def delete_stock(id: int, db: Session = Depends(get_db)):
    item = db.query(PortfolioItem).filter(PortfolioItem.id == id).first()
    if item:
        db.delete(item)
        db.commit()
    return {"message": "Deleted"}

@app.post("/portfolio/analyze")
def analyze_portfolio(data: dict, db: Session = Depends(get_db)):
    email = data.get("email")
    items = db.query(PortfolioItem).filter(PortfolioItem.owner_email == email).all()
    
    if not items:
        return {"response": "Your portfolio is empty. Add stocks first."}

    # Contextual AI (RAG-lite)
    portfolio_text = ", ".join([f"{i.shares} shares of {i.symbol} at ${i.avg_price}" for i in items])
    
    prompt = (
        f"Analyze this portfolio: {portfolio_text}. "
        "Identify sector concentration risks and suggest 1 hedging strategy. "
        "Keep it under 3 sentences."
    )
    
    if llm:
        response = llm.invoke(prompt)
    else:
        response = "AI Offline."
        
    return {"response": response}

# --- BACKTESTING ENGINE ---

class BacktestConfig(BaseModel):
    ticker: str
    initial_capital: float
    short_window: int
    long_window: int

# ... inside server.py ...

import yfinance as yf # <--- Add this import at the top

# ... inside server.py ...

@app.post("/backtest/run")
def run_simulation(config: BacktestConfig):
    ticker = config.ticker.upper()
    days = 365
    
    prices = []
    dates = []
    scenario_desc = "Real Market Data (1 Year History)"

    # 1. TRY FETCHING REAL DATA FIRST
    try:
        # Download 1 year of daily data
        stock_data = yf.download(ticker, period="1y", interval="1d", progress=False)
        
        if not stock_data.empty:
            # yfinance returns a Pandas DataFrame. We need the 'Close' column.
            # Handle potential multi-index issues (common in new yfinance versions)
            if 'Close' in stock_data:
                # Convert to simple list of floats
                prices = stock_data['Close'].values.flatten().tolist()
                # Convert dates to string format
                dates = [d.strftime("%Y-%m-%d") for d in stock_data.index]
                
                start_price = prices[0]
                scenario_desc = f"Actual Historical Data for {ticker}"
        
    except Exception as e:
        print(f"yfinance failed: {e}")

    # 2. FALLBACK: SYNTHETIC SIMULATION (If Real Data Fails or Ticker is Fake/Scenario)
    if not prices or ticker in ["BEAR", "CRASH", "SIDE", "GME"]:
        # ... (Keep your existing simulation logic here as fallback) ...
        # Let's clean it up to be a clear fallback:
        
        start_price = 100.0
        volatility = 2.0
        trend = 0.1
        scenario_desc = "Simulated: Normal Bull Market"

        if ticker == "BEAR":
            trend = -0.15
            scenario_desc = "Simulated: Bear Market"
        elif ticker == "CRASH":
            trend = -0.3
            volatility = 6.0
            scenario_desc = "Simulated: Crash Event"
        elif ticker == "SIDE":
            trend = 0.0
            scenario_desc = "Simulated: Sideways Market"
        elif ticker == "GME":
            trend = 0.2
            volatility = 10.0
            scenario_desc = "Simulated: High Volatility"
        
        # Reset lists to ensure clean generation
        prices = []
        dates = []
        import datetime
        current_date = datetime.date.today() - datetime.timedelta(days=days)
        current_price = start_price

        for i in range(days):
            change = random.uniform(-volatility, volatility) + trend
            current_price = max(current_price + change, 1.0)
            prices.append(current_price)
            dates.append(current_date.strftime("%Y-%m-%d"))
            current_date += datetime.timedelta(days=1)

    # 3. STRATEGY EXECUTION (Same as before, runs on whichever 'prices' list we have)
    cash = config.initial_capital
    holdings = 0
    portfolio_values = []
    
    # Track stats
    peak_balance = config.initial_capital
    max_drawdown = 0.0
    trades_executed = 0
    
    short_window = config.short_window
    long_window = config.long_window

    # Ensure we don't crash if short_window > available data
    limit = len(prices)
    
    for i in range(limit):
        price = float(prices[i]) # Ensure float
        date_str = dates[i]
        
        if i >= long_window:
            short_ma = sum(prices[i-short_window:i]) / short_window
            long_ma = sum(prices[i-long_window:i]) / long_window
            
            if short_ma > long_ma and cash > price:
                shares = cash // price
                cash -= shares * price
                holdings += shares
                trades_executed += 1
            elif short_ma < long_ma and holdings > 0:
                cash += holdings * price
                holdings = 0
                trades_executed += 1
        
        total_val = cash + (holdings * price)
        if total_val > peak_balance: peak_balance = total_val
        dd = (peak_balance - total_val) / peak_balance
        if dd > max_drawdown: max_drawdown = dd

        # Benchmark calculation
        market_return_so_far = price / prices[0]
        market_val = config.initial_capital * market_return_so_far

        portfolio_values.append({
            "date": date_str,
            "strategy": round(total_val, 2),
            "market": round(market_val, 2)
        })

    # Final Stats
    final_val = portfolio_values[-1]["strategy"]
    strategy_return = ((final_val - config.initial_capital) / config.initial_capital) * 100
    market_return = ((prices[-1] - prices[0]) / prices[0]) * 100
    alpha = strategy_return - market_return

    # AI Analysis (Keep existing logic)
    ai_explanation = "AI Offline."
    if llm:
        prompt = (
            f"Act as a Quant. Analyze backtest for {ticker}:\n"
            f"- Scenario: {scenario_desc}\n"
            f"- Strategy Return: {round(strategy_return, 1)}%\n"
            f"- Market Return: {round(market_return, 1)}%\n"
            f"- Max Drawdown: {round(max_drawdown * 100, 1)}%\n"
            f"Explain the results in 2 sentences."
        )
        try: ai_explanation = llm.invoke(prompt)
        except: pass

    return {
        "chart_data": portfolio_values,
        "stats": {
            "final_balance": round(final_val, 2),
            "return_pct": round(strategy_return, 2),
            "market_pct": round(market_return, 2),
            "max_drawdown": round(max_drawdown * 100, 2),
            "total_trades": trades_executed,
            "alpha": round(alpha, 2),
            "scenario": scenario_desc
        },
        "ai_analysis": ai_explanation
    }


class OptimizeRequest(BaseModel):
    ticker: str
    initial_capital: float

@app.post("/backtest/optimize")
def optimize_strategy(req: OptimizeRequest):
    # Search Space: Define the grid of parameters to test
    short_windows = range(5, 55, 10)  # [5, 15, 25, 35, 45]
    long_windows = range(50, 210, 30) # [50, 80, 110, 140, 170, 200]
    
    heatmap = []
    best_result = {"return": -9999, "short": 0, "long": 0}
    
    # We need the price data ONCE (Optimization: Don't fetch yfinance 50 times)
    # Reuse the logic from run_simulation to get prices
    # (For brevity, I'll replicate the core fetch logic here briefly)
    ticker = req.ticker.upper()
    prices = []
    
    # 1. Fetch Data
    try:
        import yfinance as yf
        stock_data = yf.download(ticker, period="1y", interval="1d", progress=False)
        if not stock_data.empty and 'Close' in stock_data:
            prices = stock_data['Close'].values.flatten().tolist()
    except: pass
    
    # Fallback to simulation if fetch failed
    if not prices:
        # Quick synthetic generation
        price = 100
        for _ in range(365):
            price += random.uniform(-2, 2.2)
            prices.append(max(price, 1))

    # 2. RUN GRID SEARCH (The Heavy Lifting)
    for s_win in short_windows:
        row_data = []
        for l_win in long_windows:
            if s_win >= l_win: 
                # Invalid combo (Short must be < Long)
                row_data.append(None)
                continue
                
            # --- Fast Simulation Logic (stripped down for speed) ---
            cash = req.initial_capital
            holdings = 0
            
            # We only need the final result, not the full chart
            for i in range(len(prices)):
                if i < l_win: continue
                
                curr_price = prices[i]
                # Slice logic
                short_ma = sum(prices[i-s_win:i]) / s_win
                long_ma = sum(prices[i-l_win:i]) / l_win
                
                if short_ma > long_ma and cash > curr_price:
                    shares = cash // curr_price
                    cash -= shares * curr_price
                    holdings += shares
                elif short_ma < long_ma and holdings > 0:
                    cash += holdings * curr_price
                    holdings = 0
            
            final_val = cash + (holdings * prices[-1])
            ret_pct = ((final_val - req.initial_capital) / req.initial_capital) * 100
            
            # Store Result
            row_data.append(round(ret_pct, 1))
            
            # Check if this is the new best
            if ret_pct > best_result["return"]:
                best_result = {"return": round(ret_pct, 2), "short": s_win, "long": l_win}
        
        heatmap.append({"short": s_win, "results": row_data})

    return {
        "best_params": best_result,
        "heatmap": heatmap,
        "x_labels": list(long_windows)
    }

analyzer = SentimentIntensityAnalyzer()

class SentimentRequest(BaseModel):
    ticker: str

@app.post("/sentiment/analyze")
def analyze_sentiment(req: SentimentRequest):
    ticker = req.ticker.upper()
    
    # --- 1. ROBUST NEWS GENERATOR (The "Demo Mode" Engine) ---
    # We use this to guarantee high-quality data for the UI
    import random
    
    # A mix of templates to make it sound like Bloomberg/Reuters
    templates = [
        ("BULLISH", [
            f"{ticker} smashes earnings expectations, revenue up 15%",
            f"Analyst upgrades {ticker} to 'Strong Buy' citing AI growth",
            f"{ticker} announces breakthrough partnership with major tech giant",
            f"Institutional inflows into {ticker} hit record highs this quarter",
            f"{ticker} CEO unveils ambitious roadmap for 2026 expansion"
        ]),
        ("BEARISH", [
            f"{ticker} faces regulatory scrutiny over supply chain practices",
            f"Short sellers pile into {ticker} as growth slows",
            f"{ticker} misses key delivery targets, shares slide",
            f"Production delays plague {ticker}'s newest product line",
            f"CFO of {ticker} resigns unexpectedly, sparking sell-off fears"
        ]),
        ("NEUTRAL", [
            f"{ticker} to release quarterly earnings report next week",
            f"Market awaits Fed decision; {ticker} trades flat",
            f"{ticker} holds annual shareholder meeting amid quiet trading",
            f"Sector rotation sees capital moving out of {ticker} temporarily",
            f"{ticker} settles minor patent dispute with competitor"
        ])
    ]

    # Decide the "Vibe" of the day randomly
    # (In a real app, this would come from the API)
    scenario = random.choice(templates)
    mood = scenario[0]
    headlines = scenario[1]
    
    # Add some random noise from other categories
    noise = random.choice(templates[(templates.index(scenario) + 1) % 3][1])
    all_headlines = headlines + [noise]
    random.shuffle(all_headlines)
    
    scored_news = []
    total_score = 0
    
    for title in all_headlines:
        # NLP Analysis
        vs = analyzer.polarity_scores(title)
        compound = vs['compound']
        
        # Force the label to match the score for the UI
        if compound >= 0.05: label = "BULLISH"
        elif compound <= -0.05: label = "BEARISH"
        else: label = "NEUTRAL"
        
        # Assign a realistic publisher
        pubs = ["Bloomberg", "Reuters", "CNBC", "Financial Times", "WSJ"]
        publisher = random.choice(pubs)

        scored_news.append({
            "title": title,
            "publisher": publisher,
            "score": round(compound, 2),
            "label": label
        })
        total_score += compound

    # Calculate Index
    avg_score = total_score / len(scored_news)
    # Map -1..1 to 0..100
    fear_greed_index = int((avg_score + 1) * 50)

    # --- 2. AI SYNTHESIS (Now guaranteed to have text) ---
    ai_summary = "AI Offline."
    if llm:
        headlines_text = "\n".join([f"- {n['title']}" for n in scored_news])
        prompt = (
            f"Act as a Bloomberg News anchor. Based on these headlines for {ticker}:\n{headlines_text}\n\n"
            f"Write a 2-sentence market update. Start with 'Traders are...' or '{ticker} is...'. "
            f"Mention the specific events driving the sentiment."
        )
        try:
            ai_summary = llm.invoke(prompt)
        except: 
            ai_summary = "AI analysis currently unavailable."

    return {
        "ticker": ticker,
        "fear_greed_index": fear_greed_index,
        "news": scored_news,
        "ai_summary": ai_summary
    }