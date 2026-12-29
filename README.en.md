# Interview practice in Japanese and English

[日本語](README.md) · English　|　[Practice in your browser](https://fengmc2001.github.io/Interview-Practice-Graduate-public/?lang=en)

How would you explain your research to someone outside your field? Try answering for a minute, then open the follow-up. Who could use the result, and when?

I wrote 18 pairs of questions and follow-ups for graduate school and engineering interviews. Each has a hint and a fictional answer. The examples stay folded away until you want to compare notes.

| Topic | Try this question |
| --- | --- |
| Grad school | What can't you conclude from your research yet? |
| Technical | How did you split your training and evaluation data? |
| Teamwork | Tell me about a time a review changed your mind. |

## Practice

1. Choose a topic and start the one-minute timer. Use the translation button to see the prompt in both languages without leaving the question.
2. To hear how you sound, record up to two minutes. The timer and recorder work independently.
3. Answer the follow-up before you open the example. Try the same question again with one concrete detail from your own experience.

The app only requests microphone access when you choose to record. Playback uses an in-memory audio clip. Deleting the clip, moving to another question or leaving the page releases it. The browser's text-to-speech service may process the written prompt remotely, depending on your device. It never receives your recording from this app.

## Run it locally

[The deck](docs/questions.js) pairs each prompt, follow-up, hint and example by ID. [The app](docs/practice.js) uses native browser APIs and has no package dependencies or account system.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the English version](http://127.0.0.1:8000/?lang=en). Run `node --test test.mjs` with Node.js 22 or later to check for duplicates and missing translations.

For shadowing with pre-recorded examples, try [OpenInterview Coach](https://fengmc2001.github.io/OpenInterview-Coach/).
