# Interview practice in Japanese and English

[日本語](README.md) · English · [中文简介](README.md#中文简介)　|　[Practice in your browser](https://fengmc2001.github.io/Interview-Practice-Graduate-public/?lang=en)

How would you explain your research to someone outside your field? Try answering for a minute, then open the follow-up, which asks who could use the result and when.

For this personal project I wrote 18 pairs of questions and follow-ups for graduate school and engineering interviews. Each has a hint and a fictional answer. The example answers stay hidden until you open them.

| Topic | Try this question |
| --- | --- |
| Grad school | What can't you conclude from your research yet? |
| Technical | How did you split your training and evaluation data? |
| Teamwork | Tell me about a time a review changed your mind. |

## Practice

1. Choose a topic and start the one-minute timer. Use the translation button to see the prompt in both languages without leaving the question.
2. To hear how you sound, record up to two minutes. The timer and recorder work independently.
3. Answer the follow-up before you open the example. Try the same question again with one concrete detail from your own experience.

The app only requests microphone access when you choose to record. The clip stays in the page's memory and is gone once you delete it, move to another question or leave the page. On some devices, the browser's text-to-speech may send the written prompt to a remote service, but your recording is never part of that.

## Run it locally

[The deck](docs/questions.js) pairs each prompt, follow-up, hint and example by ID. [The app](docs/practice.js) runs on plain browser APIs, with nothing to install and no account to create.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the English version](http://127.0.0.1:8000/?lang=en). Run `node --test test.mjs` with Node.js 22 or later to check for duplicates and missing translations.

For shadowing with pre-recorded examples, try [OpenInterview Coach](https://fengmc2001.github.io/OpenInterview-Coach/).
