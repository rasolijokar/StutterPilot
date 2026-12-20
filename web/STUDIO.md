# Speech Studio

[Open the studio](https://rasolijokar.github.io/stutterpilot/) · [Caption exercise](https://rasolijokar.github.io/stutterpilot/#experiment) · [Validation](https://rasolijokar.github.io/stutterpilot/#results)

The web interface on main extends the [archived research release](https://doi.org/10.5281/zenodo.25430483). The V3 detector, thresholds, transcription adapter and held-out results are unchanged. The interface runs from static files. For local testing, run `python -m http.server 8000 --directory web` from the repository root and visit http://localhost:8000/.

## A two-minute tour

1. Choose a three-second window. Zoom to see its waveform, spectrum or pitch and level. Coral marks a threshold crossing on the waveform. For a precise replay, select a word in the unedited synthetic script. Word timing uses Flite SLT segment boundaries, with a 75 ms lead-in for each window. The generated audio was checked against the corresponding sample frames. Playback adds a short margin. Recordings and edited text use window timing only.
2. Compare the adapted transcript with unadapted Whisper Base. Write a verbatim reference for your own recording. Highlighting uses a longest common subsequence of normalized English words, limited to 200 tokens per side. Substitutions can also leave unmatched reference tokens.
3. Inspect the local pattern checks. Each denominator counts windows with a reference pattern and both drafts. A draft gets one credit per category per window if it contains at least one matching repeated sequence of one to four adjacent words, or the same filler (um or uh). Empty strings score zero. A matching pattern might occur elsewhere in the window. This check cannot establish a deletion or replace the formal audit.
4. Select **Closest call** to hear the smallest absolute gap from any class threshold. The gap does not quantify prediction uncertainty. Open assisted review and mark each event. Model scores remain visible, so these decisions cannot serve as blinded labels. Use Export for scores and review in CSV, transcripts in TXT, combined data in JSON or a printable report. Keep the browser's print headers off to avoid extra metadata.
5. In Captions, two manually prepared versions of the same synthetic clip appear in random order. A listener rates clarity, naturalness and fidelity. Ratings last only in the page. Order, familiarity and expectations preclude causal inference.
6. Use Variability to optionally log effort, perceived stuttering, discomfort and satisfaction across situations. The example data are fictional. These informal ratings are separate from the percentage of flagged windows. Export your session log before leaving. Import also accepts earlier logs with effort only.
7. In Validation, switch between saved guest subsets and estimators. Restore primary selects the prespecified calibrated analysis for 40 inferred guests. The controls read the published JSON. No test evaluation runs in the browser.

## Privacy and checks

For adults 18 and older using their own audio or recordings they have permission to use. The sample uses saved predictions. New analyses require public weights, about 668 MB on first use. User audio, ratings and drafts stay in the tab. Only the theme preference is stored by this interface. Exported files may contain sensitive text or dates. Use the detector for research only.

Run `node web/studio4.test.cjs` and `node web/qa.mjs` for the local text, chart and acoustic checks. To replay the actual sample with downloaded weights, use `node web/smoke.mjs /absolute/path/to/pytorch_model.bin /absolute/path/to/model.safetensors` with WavLM Base+ and Whisper Base respectively. This checks both transcripts and compares scores against sample.json with absolute tolerance 0.0001.
