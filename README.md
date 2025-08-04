# Resume Builder India - MVP

A Next.js-based AI-powered resume builder specifically designed for the Indian job market with LaTeX generation capabilities.

## Features

### Core Functionality
- **AI-Powered Resume Analysis**: Analyze and enhance existing resumes using AI
- **LaTeX Resume Generation**: Generate professional LaTeX-formatted resumes
- **Multiple Templates**: Choose from Modern, Classic, Creative, and Academic templates
- **Cover Letter Generator**: Create tailored cover letters for job applications
- **Resume Upskill Recommendations**: Get personalized skill improvement suggestions

### Templates
- **Modern Professional**: Clean, contemporary design for tech/business roles
- **Classic Professional**: Traditional layout for finance, law, academia
- **Creative Modern**: Stylish design for creative industries
- **Academic Research**: Publication-focused for research positions

## Technology Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS
- **AI Integration**: Anthropic AI SDK
- **PDF Generation**: React-PDF, PDF-lib, jsPDF
- **UI Components**: Lucide React icons, Framer Motion animations
- **Development**: ESLint, Hot Toast notifications

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd resume-builder-india
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
Create a `.env.local` file with:
```
ANTHROPIC_API_KEY=your_anthropic_api_key
```

4. Run the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyze-resume/     # Resume analysis endpoint
│   │   ├── generate-latex/     # LaTeX generation endpoint
│   │   └── upskill/           # Upskill recommendations endpoint
│   └── cover-letter/          # Cover letter page
├── components/
│   ├── LaTeXResumeGenerator.js # Main resume generator component
│   └── ResumeUpskillModal.js  # Upskill modal component
└── lib/
    └── simple-latex-generator.js # LaTeX template generation
```

## API Endpoints

- `POST /api/analyze-resume` - Analyze resume content and provide feedback
- `POST /api/generate-latex` - Generate LaTeX resume from user data
- `POST /api/upskill` - Get skill improvement recommendations

## Build Commands

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Features in Detail

### Resume Analysis
- Upload existing resume for AI-powered analysis
- Get detailed feedback on content, formatting, and ATS compatibility
- Receive actionable improvement suggestions

### LaTeX Generation
- Generate professional resumes in LaTeX format
- Multiple template options for different industries
- Download as PDF or LaTeX source

### Cover Letter Generator
- Create personalized cover letters
- Match tone and content to job requirements
- Professional formatting and structure

### Upskill Recommendations
- Analyze current skills vs. job requirements
- Get personalized learning recommendations
- Track skill development progress

## Contributing

This is an MVP version. Future enhancements may include:
- User authentication and profile management
- Resume templates marketplace
- Advanced analytics and tracking
- Integration with job portals

## License

Private project - All rights reserved