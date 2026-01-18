# infrastructure/main.tf

terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0.1"
    }
  }
}

provider "docker" {}

# Build the image from our backend folder
resource "docker_image" "nexustrade_backend" {
  name = "nexustrade_backend:latest"
  build {
    context = "../backend"
  }
}

# Run the container (Simulates spinning up an EC2 instance)
resource "docker_container" "backend_server" {
  name  = "nexustrade_container"
  image = docker_image.nexustrade_backend.image_id
  ports {
    internal = 8000
    external = 8000
  }
}