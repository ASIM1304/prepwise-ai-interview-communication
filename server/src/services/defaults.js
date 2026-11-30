const { JobRole, QuestionCategory, Settings } = require("../models");
const { slugify } = require("../utils/text");

const DEFAULT_CATEGORIES = [
  ["Fundamentals", "Core concepts and terminology"],
  ["Problem Solving", "Reasoning through problems and trade-offs"],
  ["Design & Architecture", "Structuring systems and components"],
  ["Debugging & Troubleshooting", "Finding and fixing problems"],
  ["Best Practices", "Quality, testing, security and maintainability"],
  ["Real-world Scenarios", "Applying knowledge to practical situations"],
];

// Same labels the original app used, so history and resume recommendations keep working.
const DEFAULT_ROLES = [
  ["JavaScript/Node.js", "ES6+, async, Node runtime"],
  ["React", "Hooks, state, lifecycle"],
  ["Python", "OOP, data structures, stdlib"],
  ["Data Science", "ML, pandas, statistics"],
  ["DevOps", "CI/CD, Docker, Kubernetes"],
  ["System Design", "Scalability, architecture"],
  ["Database Design", "SQL, NoSQL, indexing"],
  ["General", "Behavioural & fundamentals"],
];

// Topic pack 2: core CS subjects, languages, web and database topics.
// Added once to existing databases (see ensureDefaults) so admins can still
// rename, deactivate or delete them afterwards without them coming back.
const TOPIC_PACK_2 = [
  ["Data Structures & Algorithms", "Arrays, trees, graphs, complexity"],
  ["Java", "OOP, collections, JVM, concurrency"],
  ["C Programming", "Pointers, memory, structs, file I/O"],
  ["HTML & CSS", "Semantics, layout, responsive design"],
  ["Oracle SQL", "Joins, subqueries, PL/SQL basics, tuning"],
  ["DBMS", "Normalisation, transactions, indexing, ACID"],
];

/** Seeds job roles/categories on first run (idempotent). */
async function ensureDefaults() {
  if ((await QuestionCategory.estimatedDocumentCount()) === 0) {
    await QuestionCategory.insertMany(DEFAULT_CATEGORIES.map(([name, description]) => ({ name, description })));
  }
  if ((await JobRole.estimatedDocumentCount()) === 0) {
    const names = DEFAULT_CATEGORIES.map(([n]) => n);
    await JobRole.insertMany(
      DEFAULT_ROLES.map(([label, description], i) => ({ key: slugify(label), label, description, categories: names, sortOrder: i })),
    );
  }

  // Topic pack 2: exactly once per database. A fresh database gets the pack
  // through the same path, so new and existing installs end up identical.
  const marker = await Settings.updateOne({ key: "topic-pack-2" }, { $setOnInsert: { values: { addedAt: new Date() } } }, { upsert: true });
  if (marker.upsertedCount) {
    const names = (await QuestionCategory.find({}, "name").lean()).map((c) => c.name);
    const last = (await JobRole.findOne().sort({ sortOrder: -1 }).lean())?.sortOrder ?? -1;
    await JobRole.bulkWrite(
      TOPIC_PACK_2.map(([label, description], i) => ({
        updateOne: {
          filter: { key: slugify(label) },
          update: { $setOnInsert: { key: slugify(label), label, description, categories: names, sortOrder: last + 1 + i, active: true } },
          upsert: true,
        },
      })),
    );
  }
}

module.exports = { ensureDefaults, DEFAULT_ROLES, DEFAULT_CATEGORIES, TOPIC_PACK_2 };
