# Resume Builder India - Setup Guide

## Environment Variables Setup

Create a `.env.local` file in the root directory with the following variables:

```bash
# OpenAI API Configuration (Required for AI features)
OPENAI_API_KEY=your_openai_api_key_here

# Next.js Configuration
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=your_nextauth_secret_here

# Supabase Configuration (Optional - for user management)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Razorpay Configuration (Optional - for payments)
RAZORPAY_KEY_ID=your_razorpay_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# Environment
NODE_ENV=development
```

## Getting Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to "API Keys" in the left sidebar
4. Click "Create new secret key"
5. Copy the generated key and paste it in your `.env.local` file

## Running the Application

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3001](http://localhost:3001) in your browser

## Features

- **Resume Builder**: Create professional resumes with AI assistance
- **LaTeX Generator**: Generate Overleaf-ready LaTeX resumes
- **Cover Letter Generator**: AI-powered cover letter creation
- **Job Analysis**: Analyze job descriptions and optimize resumes
- **ATS Optimization**: Ensure your resume passes through Applicant Tracking Systems

## Troubleshooting

### OpenAI API Issues
- Ensure your API key is correct and has sufficient credits
- Check that the `.env.local` file is in the root directory
- Restart the development server after adding environment variables

### Build Issues
- Clear the `.next` folder and node_modules if you encounter build errors
- Run `npm install` to ensure all dependencies are installed

### LaTeX Generator Issues
- Create a resume first in the Resume Builder before using the LaTeX generator
- Ensure you have a job description for AI optimization 