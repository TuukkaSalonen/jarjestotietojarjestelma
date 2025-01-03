import { execa } from "execa";
import chalk from "chalk";
import inquirer from "inquirer";
import fs from "fs";

async function getCurrentVersion(directory = ".") {
  const packageJson = JSON.parse(
    fs.readFileSync(`${directory}/package.json`, "utf-8")
  );
  return packageJson.version;
}

function checkBranch() {
  return execa("git", ["rev-parse", "--abbrev-ref", "HEAD"]).then((result) => {
    if (result.stdout !== "development") {
      throw new Error(
        chalk.bold.red("Please run the script on the development branch.")
      );
    }
  });
}

function checkWorkingTree() {
  return execa("git", ["status", "-s"]).then((result) => {
    if (result.stdout !== "") {
      throw new Error(
        chalk.bold.red("Please commit local changes before running the script.")
      );
    }
  });
}

async function bumpVersion(type) {
  await execa("yarn", ["version", type, "--no-git-tag-version"], { cwd: "./" });
  await execa("yarn", ["version", type, "--no-git-tag-version"], {
    cwd: "./backend",
  });
  await execa("yarn", ["version", type, "--no-git-tag-version"], {
    cwd: "./frontend",
  });
}

async function updateDevelopmentBranch() {
  return execa("git", ["checkout", "development"])
    .then(() => execa("git", ["add", "."]))
    .then(() => execa("git", ["commit", "-m", "chore: bump version"]))
    .then(() => execa("git", ["push", "origin", "development"]));
}

async function mergeToMaster(version) {
  return execa("git", ["checkout", "master"])
    .then(() =>
      execa("git", ["merge", "--no-commit", "--no-ff", "development"])
    )
    .then(() => execa("git", ["add", "."]))
    .then(() => execa("git", ["commit", "-m", `release: version ${version}`]))
    .then(() => execa("git", ["push", "origin", "master"]))
    .then(() => execa("git", ["checkout", "development"]));
}

async function runFormat() {
  return execa("yarn", ["run", "format"], { cwd: "./frontend" });
  // .then(() =>
  // execa("yarn", ["run", "format"], { cwd: "./backend" })
  // );
}

function promptVersion() {
  const questions = [
    {
      type: "list",
      name: "versionType",
      message: "Which type of version bump is this?",
      choices: ["patch", "minor", "major"],
    },
    {
      type: "confirm",
      name: "confirm",
      default: false,
      message: "Are you sure you want to merge changes to master and push?",
    },
  ];

  return inquirer.prompt(questions);
}

checkBranch()
  .then(runFormat)
  .then(checkWorkingTree)
  // Run tests here
  .then(promptVersion)
  .then(async (answers) => {
    if (answers.confirm) {
      // Bump versions without committing
      await bumpVersion(answers.versionType);
      // Commit bumped version numbers to development
      await updateDevelopmentBranch();
      const version = await getCurrentVersion();
      // Merge development into master
      await mergeToMaster(version);
      console.log(
        chalk.green(`Successfully merged version ${version} to master.`)
      );
    } else {
      console.log(chalk.yellow("Operation aborted by user."));
      process.exit(0);
    }
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
