
# MAROC IMMO — Real Estate Marketplace

A modern, responsive real estate marketplace for Morocco where users can buy, rent, and publish properties.

MAROC IMMO connects property seekers with property owners through a professional platform. Property owners can submit listings, and administrators must approve each listing before it becomes publicly visible.

## Overview

MAROC IMMO is a real estate marketplace designed for the Moroccan market.

The platform supports three user roles:

- **Client** — Search, buy, rent, save, and contact property owners.
- **Owner** — Publish and manage property listings.
- **Admin** — Manage users, properties, and property approval.

The frontend is built with React and follows the existing UI/UX designs created with Google Stitch.

## Features

### Public Website

- Responsive homepage
- Property search and filtering
- Buy and rent property listings
- Property details
- Property image gallery
- Search by city and property type
- Property characteristics and amenities
- Contact property owners
- Featured properties
- Popular Moroccan cities

### Client Dashboard

- Personal dashboard
- Favorite properties
- Recently viewed properties
- Manage property inquiries
- Manage visit requests
- Update profile information

### Owner Dashboard

- Owner dashboard with statistics
- Create and manage property listings
- Multi-step property submission form
- Upload property images
- Save properties as drafts
- Track property approval status
- Edit rejected listings
- Resubmit properties for approval
- Manage published properties
- Manage client inquiries

### Admin Dashboard

- Admin dashboard with statistics
- Manage users and owners
- Manage clients
- Manage property listings
- Review submitted properties
- Approve or reject listings
- Request property corrections
- Manage property categories
- Manage cities
- Manage platform content

## Property Approval Workflow

All property listings submitted by owners must be reviewed by an administrator before publication.

```text
Draft
  |
  v
Pending Review
  |
  v
Admin Review
  |
  +----> Approved ----> Published
  |
  +----> Rejected ----> Owner Edits
  |                         |
  |                         v
  |                    Resubmitted
  |
  +----> Changes Requested
                |
                v
          Owner Edits
                |
                v
          Resubmitted
```

Pending and rejected properties must not appear in public property search results.

## Technology Stack

### Frontend

- React
- JavaScript
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Hook Form
- Zod
- Lucide React
- Recharts

### Development Tools

- Node.js
- npm
- Git

## Project Structure

```text
maroc-immo/
├── stitch/                 # Google Stitch UI/UX designs
├── public/                 # Static assets
├── src/
│   ├── assets/             # Images, fonts, icons
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── properties/
│   │   ├── forms/
│   │   └── ui/
│   ├── layouts/
│   │   ├── PublicLayout.jsx
│   │   ├── ClientLayout.jsx
│   │   ├── OwnerLayout.jsx
│   │   └── AdminLayout.jsx
│   ├── pages/
│   │   ├── public/
│   │   ├── auth/
│   │   ├── client/
│   │   ├── owner/
│   │   └── admin/
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── propertyService.js
│   │   └── inquiryService.js
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   ├── routes/
│   │   └── AppRoutes.jsx
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Installation

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd maroc-immo
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file based on `.env.example`.

```bash
cp .env.example .env
```

Example environment variable:

```env
VITE_API_URL=http://localhost:8000/api
```

The API URL will be used for future integration with the FastAPI backend.

### 4. Start the Development Server

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build production application
npm run preview   # Preview production build
```

## Demo Accounts

The frontend uses mock authentication during development.

| Role | Email |
|---|---|
| Admin | admin@marocimmo.ma |
| Client | client@marocimmo.ma |
| Owner | owner@marocimmo.ma |

Use the development password configured in the mock authentication service.

**Note:** Mock authentication is for development only and is not suitable for production security.

## Property Categories

The platform supports the following property types:

- Apartment
- Villa
- House
- Land
- Commercial Property
- Office
- Studio
- Traditional Riad

## Supported Cities

The platform includes property listings from major Moroccan cities:

- Casablanca
- Rabat
- Marrakech
- Tanger
- Agadir
- Fès
- Meknès
- Mohammedia

Property prices are displayed in Moroccan Dirham (MAD).

## Backend Integration

This repository contains the frontend only.

The application currently uses mock data and frontend services.

The frontend is designed to be integrated with a future backend built with:

- FastAPI
- Python
- PostgreSQL
- SQLAlchemy
- Alembic
- JWT Authentication

The `services/` directory separates API and data logic from UI components to simplify future backend integration.

## UI/UX Design

The frontend implementation is based on the existing Google Stitch designs located in the `stitch/` directory.

The goal is to maintain consistency with the original designs, including:

- Layout
- Colors
- Typography
- Components
- Navigation
- Responsive behavior

## Responsive Design

MAROC IMMO is designed to work on:

- Desktop
- Tablet
- Mobile

The interface adapts property grids, navigation, dashboards, forms, and tables to different screen sizes.

## Future Improvements

- FastAPI backend integration
- PostgreSQL database
- Real user authentication
- Real property image uploads
- Advanced property search
- Interactive map integration
- Email notifications
- Owner and client messaging
- Property visit scheduling
- SEO optimization
- Arabic language and RTL support
- Production deployment

## License

This project is developed for the MAROC IMMO real estate marketplace.

Add an appropriate license before distributing the project publicly.
