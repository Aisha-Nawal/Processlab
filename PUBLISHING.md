# Publish ProcessLab to GitHub Pages

The project is ready to publish, but a GitHub Pages URL is not live until a repository is created in the student's GitHub account and Pages is enabled.

1. Sign in at https://github.com/.
2. Click **+ → New repository**. Name the repository `processlab`. Select **Public** if your course requires public GitHub Pages access. Review what will be public; do not upload the private technical report or IDs unless the course expressly requires it.
3. Open the extracted project folder, not its parent ZIP. Upload the contents (all files and directories, including `assets` and `tests`) to the repository root using GitHub's upload option or Git commands.
4. Commit the files to the `main` branch.
5. Open **Settings → Pages**. Under build and deployment, choose **Deploy from a branch**, select **main** and **/(root)**, and save.
6. Wait until GitHub reports the site is published. Copy the actual URL; its typical form is:
   https://YOUR-GITHUB-USERNAME.github.io/processlab/
7. Open the published site. Run a sample simulation, change a policy, verify that the embedded video plays, and check CSV download.
8. Replace the marked GitHub Pages URL field in the editable technical report with the actual published URL. If desired, also add your repository URL:
   https://github.com/YOUR-GITHUB-USERNAME/processlab
9. Export the updated Word report to PDF. Submit the final PDF/report to Canvas before the deadline, per your instructor's directions.

## Optional command-line publishing

After creating the empty repository, open a terminal in the project folder, replace YOUR-GITHUB-USERNAME, and run:

```bash
git init
git add .
git commit -m "Build ProcessLab CPU scheduling simulator"
git branch -M main
git remote add origin https://github.com/YOUR-GITHUB-USERNAME/processlab.git
git push -u origin main
```

You must authenticate using your own GitHub account. Do not share your password or token.
