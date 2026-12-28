import { test } from "node:test";
import assert from "node:assert/strict";
import { D } from "../src/data/data.js";
import { createCore } from "../src/domain/core.js";
import { studySummaries } from "../src/data/study-summaries.js";
import { receivedMaterials } from "../src/data/received-materials.js";
import { supplementalQuestions } from "../src/data/supplemental-quizzes.js";
import { pdfAnswerKeys } from "../src/data/pdf-simulado-keys.js";

test("Resumos e biblioteca cobrem as seis matérias e os oito PDFs únicos", () => {
  assert.equal(studySummaries.length, 6);
  const counts = Object.fromEntries(studySummaries.map(item => [item.id, item.topics.length]));
  assert.deepEqual(counts, { pt: 18, hp: 8, rl: 4, in: 7, dc: 6, dh: 18 });
  assert.ok(studySummaries.every(subject => subject.topics.every(topic => topic.ultima_revisao === "28/12/2026" && topic.revisao_pendente === false)));
  assert.deepEqual(new Set(studySummaries.map(x => x.id)), new Set(["pt", "hp", "rl", "in", "dc", "dh"]));
  assert.equal(receivedMaterials.length, 8);
  assert.equal(new Set(receivedMaterials.map(x => x.id)).size, receivedMaterials.length);
  assert.ok(receivedMaterials.every(x => x.filename.toLowerCase().endsWith(".pdf")));
  assert.ok(receivedMaterials.every(x => x.scope && x.title && x.group));
});

test("Gabaritos dos sete simulados PDF possuem cinco letras válidas", () => {
  const simulations = receivedMaterials.filter(x => x.answerKey);
  assert.equal(simulations.length, 7);
  assert.equal(Object.keys(pdfAnswerKeys).length, 7);
  for (const item of simulations) {
    assert.equal(pdfAnswerKeys[item.id]?.length, 5, item.id);
    assert.ok(pdfAnswerKeys[item.id].every(letter => ["A", "B", "C", "D", "E"].includes(letter)));
    assert.equal(item.questions, 5);
  }
  assert.equal(receivedMaterials.find(x => x.id === "dh-apostila-01").answerKey, undefined);
});

test("Questões suplementares têm alternativas e gabaritos válidos", () => {
  assert.deepEqual(new Set(supplementalQuestions.map(x => x.module)), new Set(["pt", "hp", "rl", "in", "dc", "dh"]));
  for (const bank of supplementalQuestions) {
    assert.ok(bank.questions.length >= 11);
    for (const [prompt, options, correct, explanation] of bank.questions) {
      assert.ok(prompt.length > 15);
      assert.equal(options.length, 5);
      assert.ok(Number.isInteger(correct) && correct >= 0 && correct < options.length);
      assert.ok(explanation.length > 10);
    }
  }
});

test("Tópicos do edital e conteúdo complementar ficam separados; simulado completo tem 60 questões", () => {\n  assert.equal(D.find(module => module.id === "pt").c.length, 18);\n  assert.equal(D.find(module => module.id === "in").c.length, 7);\n  assert.equal(D.find(module => module.id === "dc").c.length, 6);\n  const core = createCore(D);\n  assert.ok(core.groups.find(group => group.id === "extra").modules.includes("geo"));\n  assert.ok(!core.groups.find(group => group.id === "hp").modules.includes("geo"));\n  const quiz = core.makeQuiz("exam");\n  assert.equal(quiz.items.length, 60);\n  for (const group of core.groups.slice(0, 6)) assert.equal(quiz.items.filter(item => core.qm.get(item.id).group === group.id).length, 10);\n});\n\ntest("Simulado por matéria sorteia até dez questões e persiste o modo", () => {
  const data = D.map(module => ({
    ...module,
    c: module.c.map(topic => topic.slice()),
    q: module.q.map(question => question.slice())
  }));
  for (const bank of supplementalQuestions) {
    const module = data.find(item => item.id === bank.module);
    module.q.push(...bank.questions.map(question => [...question, false]));
  }
  const core = createCore(data);
  for (const subject of ["pt", "hp", "rl", "in", "dc", "dh"]) {
    const quiz = core.makeQuiz("subject", subject, core.questions.length);
    assert.ok(quiz && quiz.items.length > 0 && quiz.items.length <= 10);
    assert.ok(quiz.items.every(item => core.qm.get(item.id).group === subject));
    const state = core.fresh();
    state.quiz = quiz;
    const restored = core.normalize(JSON.parse(JSON.stringify(state)));
    assert.equal(restored.quiz.mode, "subject");
    assert.equal(restored.quiz.items.length, quiz.items.length);
  }
});

test("Respostas do PDF são preservadas no histórico por conta e no cache local", () => {
  const core = createCore(D);
  const state = core.fresh();
  state.pdfQuiz = { id: "in-windows-13", answers: [2, 1, 0, 3, 4], started: Date.now(), finished: false, ended: null, score: null };
  state.pdfAttempts.push({ id: "in-windows-13", answers: [2, 1, 0, 3, 4], score: 5, day: core.dateKey(), seconds: 84 });
  const restored = core.normalize(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.pdfQuiz.answers, [2, 1, 0, 3, 4]);
  assert.equal(restored.pdfQuiz.finished, false);
  assert.equal(restored.pdfAttempts[0].score, 5);
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  assert.ok(core.write(storage, restored));
  const fromCache = core.read(storage).state;
  assert.deepEqual(fromCache.pdfQuiz.answers, [2, 1, 0, 3, 4]);
  assert.equal(fromCache.pdfAttempts.length, 1);
});
