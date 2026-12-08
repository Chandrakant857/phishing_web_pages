# Phishing Email Analyser

This Flask website adapts the desktop app for phones, tablets, and computers. The home page is a menu that opens separate pages. The website includes text analysis, example emails, phishing tips, all three awareness quizzes, and best scores saved per browser.

## Run on Windows

1. Extract this ZIP. Copy your existing `phishing_email_model.joblib` file into the extracted `phishing_web_pages` folder beside its new `app.py`. Use the model you trained and trust. The requirements use scikit-learn 1.6.1, the version previously used by the desktop app. If you retrained the model in another version, match that version before deployment.
2. Open the extracted folder in VS Code and open its PowerShell terminal.
3. Run the following commands separately.

   ```powershell
   python -m pip install -r requirements.txt
   python app.py
   ```

4. Open http://127.0.0.1:5000 in your browser. Try both example emails and complete a quiz. The learning sections work without the model, while analysis requires it.

## Make it available to other devices

Deploy the folder to an HTTPS hosting service that runs Python. The files include a server start command for production. Configure the service to install dependencies from `requirements.txt`, supply your model file on the server, and start the app with the following command on Linux hosts that provide a PORT environment variable.

```sh
waitress-serve --listen=0.0.0.0:${PORT:-8000} app:app
```

If your host stores the model separately from the app, set `PHISHING_MODEL_PATH` to its server file path. Open the public HTTPS address supplied by the hosting service and verify that analysis works there before sharing it.

The server receives the text submitted for analysis. The application does not save submitted email text or associate scores with accounts. The homepage asks users to remove sensitive details before submission.
