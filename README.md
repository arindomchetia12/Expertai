cd # Expertai (CSV Visualizer)

A full-stack web application that allows users to upload CSV files and visualize their data through interactive charts.

## Project Structure

The project is split into two main parts:
- `client`: The frontend application built with React and Vite.
- `server`: The backend API built with Node.js and Express.

## Tech Stack

### Frontend
- **React**: UI library
- **Vite**: Build tool and dev server
- **Recharts**: Charting library for data visualization
- **Axios**: HTTP client for API requests

### Backend
- **Node.js & Express**: API framework
- **MongoDB & Mongoose**: Database and object modeling
- **Multer**: Middleware for handling file uploads
- **PapaParse**: CSV parsing library

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/) (running locally or via MongoDB Atlas)

## Getting Started

### 1. Backend Setup

1. Navigate to the `server` directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `server` directory and configure your environment variables:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/expertai
   ```
   *(Update the `MONGODB_URI` if you are using a different connection string or MongoDB Atlas)*

4. Start the backend development server:
   ```bash
   npm run dev
   ```
   The server should start running on `http://localhost:5000`.

### 2. Frontend Setup

1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The frontend should now be accessible at `http://localhost:5173`.

## Usage

1. Once both servers are running, open your browser and navigate to `http://localhost:5173`.
2. Use the provided interface to upload a `.csv` file.
3. The file is sent to the backend, parsed, and stored in the MongoDB database.
4. The client then retrieves the structured data and generates interactive visualizations using Recharts.
