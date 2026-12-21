# Speech Studio

[Open the studio](https://rasolijokar.github.io/stutterpilot/) · [Caption exercise](https://rasolijokar.github.io/stutterpilot/#experiment) · [Validation](https://rasolijokar.github.io/stutterpilot/#results)

The [v2026.12.20 interface release](https://doi.org/10.5281/zenodo.25470814) extends the [archived research release](https://doi.org/10.5281/zenodo.25430483). The V3 detector, thresholds, transcription adapter and held-out results are unchanged. The interface runs from static files. First assemble runtime assets as described in web/README.md. For local testing, run `python -m http.server 8000 --directory web` from the repository root and visit http://localhost:8000/.

## A two-minute tour

1. Choose a three-second window. Zoom to see its waveform, spectrum or pitch and level. Coral marks a threshold crossing on the waveform. For a precise replay, select a word in the unedited synthetic script. Word timing uses Flite SLT segment boundaries, with a 75 ms lead-in for each window. The generated audio was checked against the corresponding sample frames. Playback adds a short margin. Recordings and edited text use window timing only.
2. Compare the adapted transcript with unadapted Whisper Base. Write a verbatim reference for your own recording. Highlighting uses a longest common subsequence of normalized English words, limited to 200 tokens per side. Substitutions can also leave unmatched reference tokens.
3. Inspect the local pattern checks. Each denominator counts windows with a reference pattern and both drafts. A draft gets one credit per category per window if it contains at least one matching repeated sequence of one to four adjacent words, or the same filler (um or uh). Empty strings score zero. A matching pattern might occur elsewhere in the window. This check cannot establish a deletion or replace the formal audit.
4. Select **Closest call** to hear the smallest absolute gap from any class threshold. The gap does not quantify prediction uncertainty. Open assisted review and mark each event. Model scores remain visible, so these decisions cannot serve as blinded labels. Use Export for scores and review in CSV, transcripts in TXT, combined data in JSON or a printable report. Keep the browser's print headers off to avoid extra metadata.
5. In Captions, two manually prepared versions of the same synthetic clip appear in random order. A listener rates clarity, naturalness and fidelity. Ratings last only in the page. Order, familiarity and expectations preclude causal inference.
6. [Variability](https://rasolijokar.github.io/stutterpilot/#tracker) lets adults check in without a recording, or use **Add to tracker** after a recording. Describe what you got to say, what helped, what you would like next time and any optional ratings. **View example** is fictional and separate from your journal. The listener card displays only the selected request. Closing it reveals the journal, so take the device back first.
   - Compare two moments and filter by situation. The latest request is the most recent explicit preference within the filter. It is independent of observed supports. A support tally counts selections on entries marked Yes. Silence by choice and skipped responses are kept separate. Prompts use transparent comparisons of reported ratings and audio flags. They do not infer causes or evaluate treatment.
   - Only scored recordings contribute to detector rates. Missing entries have no value, while a rating of zero is retained. Spread across recordings uses the sample standard deviation across recordings. A single recording cannot produce an SD.
   - **Export log** saves the entire journal as an unencrypted JSON file. **Import** merges identical entries once, supports SP-log-v1 and SP-log-v2, and limits each journal to 500 entries. Use a separate tab and file per person. The print view summarizes the filtered selection and selected pair. Review private details before sharing. Test with `node web/journal.test.cjs`.
7. In Validation, switch between saved guest subsets and estimators. Restore primary selects the prespecified calibrated analysis for 40 inferred guests. The controls read the published JSON. No test evaluation runs in the browser.

## Privacy and checks

For adults 18 and older using their own audio or recordings they have permission to use. The sample uses saved predictions. New analyses require public weights, about 668 MB on first use. User audio, ratings and drafts stay in the tab. The theme is a browser preference. The journal display toggle uses session storage. Exported files may contain sensitive text or dates. Use the detector for research only.

Run `node web/studio4.test.cjs` and `node web/qa.mjs` for the local text, chart and acoustic checks. To replay the actual sample with downloaded weights, use `node web/smoke.mjs /absolute/path/to/pytorch_model.bin /absolute/path/to/model.safetensors` with WavLM Base+ and Whisper Base respectively. This checks both transcripts and compares scores against sample.json with absolute tolerance 0.0001.

## Sampling and privacy

Detector counts are hidden by default. The tab remembers the toggle, not the journal. Export includes counts even when hidden. A custom listener message is optional and travels inside the log, never inside a research request. Check that your download succeeded. A tab-close warning is best effort only.

The optional view shows 95% Wilson score intervals. The satisfaction prompt requires nonoverlapping intervals and higher satisfaction alongside a higher rate. This heuristic is not a test of change. Windows within a recording may be dependent. The sampling tool uses exact binomial quantiles for independent windows and a discrete distribution of absolute differences for two independent recordings at the same assumed rate. It excludes model error and does not prescribe a sample size.

The listening page uses five slices of the synthetic sample. The script supplies the intended repetition and filler labels. No podcast voices are streamed. See [activities](Instructor-guide.pdf) and [summary](At-a-glance.pdf).
