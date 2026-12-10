# Recall

![Screenshot](./frontend/public/screenshot-2026-12-10_13-04-47-chromium.png)

A spaced-repetition app I built because I my notes app is filled with notes I never revise.

You add cards — front, back, whatever the subject. The app decides what you should see today based on how well you've been doing. Cards you struggle with come back fast. Cards you nail disappear for weeks. You don't review everything; you review what's actually due.

Built this for myself. I use it daily.

## How it works

Each card carries its own schedule: an ease factor, a streak, a gap in days, a lapse count. When you grade a card — Failed, Hard, Good, Easy — a small SM-2-inspired scheduler updates those fields and pushes the due date forward. Cards you fail come back tomorrow. Cards you find trivial might not show up for months.

The queue each day is just "cards whose due date has arrived, plus new cards." When it's empty, you're done. Come back tomorrow.

## Why I decided to build this

I was inspired by Anki, an app I never got to fully apreciate. Anki is a desktop app, it's IOS equivalent cossts money. Therefore, I built a similar app that's primary focus isn't language learning but studying in general. I also designed my app to be fairly easy to use for newcommers.

## Stack

- **Backend:** Django + Django REST Framework, session auth
- **Frontend:** React + TypeScript + Vite
- **Database:** SQLite 

## Running it locally

Backend:
```
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
Frontend, in a second terminal:

```
cd frontend
npm install
npm run dev
```