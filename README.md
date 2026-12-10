
<p align="center">
  <img src="public/images/Mind_Safari_Logo_2.png" alt="MindSafari logo" width="160">
</p>

<h1 align="center">MindSafari (Beta)</h1>

<p align="center">
  A wellbeing platform for primary school students and their teachers,
  built by the MindSafari team.
</p>

<p align="center">
  <a href="https://service-beta-mindsafari-549946783336.australia-southeast1.run.app/"><strong>Live Beta Platform</strong></a>
  ·
  <a href="https://mindsafari.com.au/">Official Website</a>
</p>

---

## About

MindSafari helps young students understand their emotions, reflect on
their day, and develop emotional awareness, while giving teachers a
simple way to monitor their class's wellbeing over time.

The platform aims to support social and emotional learning through
interactive activities, guided reflections, and gamified experiences.

### For Students

- Mood check-ins with Momo, the MindSafari companion.
- Guided reflection pages covering daily experiences, emotions,
  and life questions through text and drawing.
- A calendar of past journal entries.

### For Teachers

- A Teacher Hub with student profiles and journal entry history.
- Tasks and announcements sent directly to students.
- An AI-powered classroom transcriber that records classroom
  check-ins, generates transcripts and wellbeing summaries,
  and allows teachers to refine reports with an AI assistant.

## Live Beta

The main beta platform is deployed on Google Cloud Run and
represents the implementation contained in this repository.

[Access MindSafari Beta](https://service-beta-mindsafari-549946783336.australia-southeast1.run.app/)

## Tech Stack

| Layer | Tools |
|---|---|
| UI/UX Design & Prototyping | Figma |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js 20, Express.js |
| Database | MongoDB Atlas, Mongoose |
| AI Transcription | OpenAI `gpt-4o-mini-transcribe` |
| AI Summaries & Chat | OpenAI `gpt-4o-mini` |
| Containerisation | Docker |
| CI/CD | Google Cloud Build |
| Cloud Hosting | Google Cloud Run (`australia-southeast1`) |

## Project Structure

```text
.
├── api/
│   ├── server.js          # Express API and static file server
│   ├── package.json
│   └── seed/
│       └── seedAdmin.js   # Creates an initial admin user
├── public/                # Frontend pages, scripts, styles and assets
├── Dockerfile
└── cloudbuild.yaml        # Build, push and deploy to Cloud Run
```

## Running Locally

### 1. Install Dependencies

```bash
cd api
npm install
```

### 2. Configure Environment Variables

Create an `api/.env` file:

```env
MONGO_URI=your-mongodb-atlas-connection-string
OPENAI_API_KEY=your-openai-api-key
PORT=8080
```

### 3. Start the Server

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

### 4. Access the Application

Open [http://localhost:8080](http://localhost:8080).

### Creating an Admin User

To create an initial admin user, run the following command
from the `api` directory with `MONGO_URI` configured:

```bash
node seed/seedAdmin.js
```

## Deployment

MindSafari is containerised using Docker and deployed through
Google Cloud Build and Google Cloud Run.

The deployment pipeline is configured in `cloudbuild.yaml`:

1. Build the Docker image.
2. Push the image to the container registry.
3. Deploy the image to Google Cloud Run.

Sensitive environment variables, including `MONGO_URI` and
`OPENAI_API_KEY`, are configured on the Cloud Run service
and are not stored in the repository.

---

## Side Projects

The following projects were developed alongside MindSafari
to explore additional features, promote the platform, and
experiment with new concepts.

### MindSafari – Official Website

[Visit Website](https://mindsafari.com.au/)

The official landing page for MindSafari, showcasing the product,
its vision, educational objectives, and features.

### MindSafari – Emotion Sorting Minigame

[Play Minigame](https://mind-safari-game.vercel.app/) |
[GitHub Repository](https://github.com/Sam-ang-code/MindSafariGame)

A promotional educational minigame where players help Ellie the
Elephant sort emotion bubbles into their corresponding labelled
jars within a time limit.

### AI Classroom Transcriber

[Try Prototype](https://transcriber-phi-nine.vercel.app/) |
[GitHub Repository](https://github.com/Sam-ang-code/teachertool-MD)

An experimental AI-powered transcription tool that records
student-teacher interactions and generates structured reports.

This standalone prototype supports approximately two minutes
of conversation and may occasionally produce AI hallucinations.
The primary implementation is integrated into the MindSafari
teacher platform.

### MindSafari – Mobile App Concept

[Try Mobile Demo](https://mindsafariphonedemo.vercel.app/) |
[GitHub Repository](https://github.com/Sam-ang-code/mindsafariphonedemo)

An experimental mobile interface concept exploring how MindSafari
could be adapted for smartphones.

The prototype serves as an early design and functionality
demonstration rather than a finalised mobile application.

---

## Development History

This repository represents a consolidated public snapshot of
the MindSafari beta platform.

MindSafari was originally developed across multiple private
repositories, with over 300 commits contributed by past and
present members of the team throughout its development.

For accessibility and presentation purposes, the implementation
has been consolidated into this repository. As a result, the
commit history here does not reflect the complete development
timeline or individual contributions.

The project carries forward code, assets, design work, and
research from its earlier development stages.

## Acknowledgements

MindSafari would not exist without the contributions of everyone
who has worked on the project since its beginning.

### Developers

- Tayat Angkasuwapala
- Melissa Lee
- Sarah Aiko Sitompul
- Ishaan Chandra
- Kanishka Sarkar

### Design

- Aidan Wibrata
- Janelle Song
- Katrina Balonan
- Alexandry Indrawan

### Leadership

- Veer Virk
- Geraldus Dharma
- Jasmine Kurniawan

Special thanks to everyone who contributed research, testing,
feedback, and support throughout the development of MindSafari.

## License

© 2026 the MindSafari team. All rights reserved.

MindSafari began as a student project under Enactus and grew into an independent
startup, taking part in programs such as Startmate and running pilots with schools.
It is no longer in active development. This repository is shared publicly to
preserve and showcase the team's work.

The code, designs, artwork, characters (including Momo and Ellie), and the
MindSafari name and logo belong to their respective contributors and may not be
reused or redistributed without permission. If you'd like to reference or build
on any part of it, please open an issue or contact the repository owner, and
credit the MindSafari team.
