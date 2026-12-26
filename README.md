# Oor

Private meeting notes that stay on your device. "Oor" is Dutch for "ear".

**Try it: https://nateghi-hamidreza.github.io/oor/**

Choose a recording, and Oor makes a transcript, a summary and a list of possible action items. Everything runs in your browser, so your recording is never uploaded.

- Speech to text with [Whisper](https://huggingface.co/onnx-community/whisper-base)
- Summaries with [Qwen3 0.6B](https://huggingface.co/onnx-community/Qwen3-0.6B-ONNX-OPT) on your graphics chip (WebGPU)
- Built with React, TypeScript and [Transformers.js](https://github.com/huggingface/transformers.js)

It works for English. The first time, your browser downloads the models: about 77 MB for the transcript and 356 MB for summaries.

## How it works

Every click starts some work. The work leads to the next state, or back to the one before it if something goes wrong.

```mermaid
flowchart TD
    empty([Nothing open])
    ready([Audio ready])
    transcript([Transcript shown, note saved])
    summary([Summary shown, note saved again])

    read[Read the audio]
    check{Can this device run the language model?}

    empty -- Choose audio --> read
    read --> ready
    ready -- Transcribe --> loadSpeech

    subgraph speech [Speech worker: Whisper]
        loadSpeech[Load the model, first time only] --> transcribe[Transcribe in 30-second chunks]
    end

    transcribe --> transcript
    transcript -- Summarize --> check
    check -- Yes --> loadLanguage

    subgraph language [Language worker: Qwen3]
        loadLanguage[Load the model, first time only] --> long{Over 1,000 words?}
        long -- Yes --> parts[Summarize each part]
        parts --> long
        long -- No --> write[Write the summary]
    end

    write --> summary

    empty -- Sample or saved note --> transcript

    read -. Unreadable file .-> empty
    transcribe -. Error .-> ready
    check -. No .-> transcript
    write -. Error .-> transcript

    classDef state fill:#E1F5EE,stroke:#0F6E56,color:#085041
    class empty,ready,transcript,summary state
```

Rounded green shapes are states, where Oor waits for you. The other shapes are work. Dotted arrows show problems. An error in any step of a worker takes you back the same way.

A sample or saved note that already has a summary shows it right away.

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
