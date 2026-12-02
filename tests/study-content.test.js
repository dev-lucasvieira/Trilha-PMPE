import { test } from "node:test";
import assert from "node:assert/strict";
import { D } from "../data.js";
import { createCore } from "../core.js";
import { studySummaries } from "../study-summaries.js";
import { receivedMaterials } from "../received-materials.js";
import { supplementalQuestions } from "../supplemental-quizzes.js";

test("Resumos e biblioteca cobrem as seis matérias e os oito PDFs únicos", () => {
  assert.equal(studySummaries.length, 6);
  assert.deepEqual(new Set(studySummaries.map(x => x.id)), new Set(["pt", "hp", "rl", "in", "dc", "dh"]));
  assert.equal(receivedMaterials.length, 8);
  assert.equal(new Set(receivedMaterials.map(x => x.id)).size, receivedMaterials.length);
  assert.ok(receivedMaterials.every(x => x.filename.toLowerCase().endsWith(".pdf")));
  assert.ok(receivedMaterials.every(x => x.scope && x.title && x.group));
});

test("Questões suplementares têm alternativas e gabaritos válidos", () => {
  assert.deepEqual(new Set(supplementalQuestions.map(x => x.module)), new Set(["pt", "hp", "rl", "in", "dc", "dh"]));
  for (const bank of supplementalQuestions) {
    assert.ok(bank.questions.length >= 3);
    for (const [prompt, options, correct, explanation] of bank.questions) {
      assert.ok(prompt.length > 15);
      assert.ok(options.length >= 4);
      assert.ok(Number.isInteger(correct) && correct >= 0 && correct < options.length);
      assert.ok(explanation.length > 10);
    }
  }
});

test("Simulado por matéria sorteia até dez questões e persiste o modo", () => {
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
