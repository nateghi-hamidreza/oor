# Oor

Private meeting notes that stay on your device. "Oor" is Dutch for "ear".

**Try it: https://nateghi-hamidreza.github.io/oor/**

Choose a recording, and Oor makes a transcript, a summary and a list of possible action items. Everything runs in your browser, so your recording is never uploaded.

- Speech to text with [Whisper](https://huggingface.co/onnx-community/whisper-base)
- Summaries with [Qwen3 0.6B](https://huggingface.co/onnx-community/Qwen3-0.6B-ONNX-OPT) on your graphics chip (WebGPU)
- Built with React, TypeScript and [Transformers.js](https://github.com/huggingface/transformers.js)

It works for English. The first time, your browser downloads the models: about 77 MB for the transcript and 356 MB for summaries.

## Run it

You need Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Then open the address shown in the terminal, usually http://localhost:5173.

## Test it

```bash
npm test
```
