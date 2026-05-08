"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { Card } from "../../components/Card";

type QuestionItem = {
  id: number;
  question: string;
  answer: string;
};

const initialQuestions: QuestionItem[] = [
  {
    id: 1,
    question: "Which exam should I prepare for engineering colleges?",
    answer: "JEE Main is the most common starting point.",
  },
  {
    id: 2,
    question: "How can I shortlist colleges faster?",
    answer: "Use rank, location, fees, and placement data together.",
  },
];

export default function QaPage() {
  const [questions, setQuestions] = useState<QuestionItem[]>(initialQuestions);
  const [questionText, setQuestionText] = useState("");
  const [answerText, setAnswerText] = useState("");
  const [selectedQuestionId, setSelectedQuestionId] = useState<number>(initialQuestions[0].id);

  const selectedQuestion = useMemo(
    () => questions.find((item) => item.id === selectedQuestionId) ?? questions[0] ?? null,
    [questions, selectedQuestionId]
  );

  function handleAskQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion) return;

    const nextId = questions.length > 0 ? Math.max(...questions.map((item) => item.id)) + 1 : 1;
    setQuestions((current) => [{ id: nextId, question: trimmedQuestion, answer: "" }, ...current]);
    setSelectedQuestionId(nextId);
    setQuestionText("");
    setAnswerText("");
  }

  function handleAnswerQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedAnswer = answerText.trim();
    if (!selectedQuestion || !trimmedAnswer) return;

    setQuestions((current) =>
      current.map((item) =>
        item.id === selectedQuestion.id ? { ...item, answer: trimmedAnswer } : item
      )
    );
    setAnswerText("");
  }

  return (
    <section className="space-y-8 animate-fade-in">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Q/A</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Ask questions and keep answers organized
          </h1>
          <p className="text-sm leading-6 text-slate-600">
            A simple space for students and notes while you shortlist colleges.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card title="Ask question" className="animate-rise">
          <form className="space-y-4" onSubmit={handleAskQuestion}>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">Question</span>
              <textarea
                value={questionText}
                onChange={(event) => setQuestionText(event.target.value)}
                placeholder="Type your question..."
                rows={5}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition-all duration-300 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
              />
            </label>

            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 px-5 py-3 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20"
            >
              Add question
            </button>
          </form>
        </Card>

        <Card title="Answer question" className="animate-rise" style={{ animationDelay: "80ms" }}>
          <div className="space-y-4">
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-indigo-700">
                Selected question
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-800">
                {selectedQuestion?.question ?? "No questions available."}
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleAnswerQuestion}>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Answer</span>
                <textarea
                  value={answerText}
                  onChange={(event) => setAnswerText(event.target.value)}
                  placeholder="Write an answer..."
                  rows={5}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition-all duration-300 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                Save answer
              </button>
            </form>
          </div>
        </Card>
      </div>

      <Card title="List view of questions" className="animate-slide-up">
        <div className="space-y-3">
          {questions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedQuestionId(item.id)}
              className={`w-full rounded-2xl border p-4 text-left transition-all duration-300 ${
                selectedQuestionId === item.id
                  ? "border-blue-200 bg-blue-50/60 shadow-sm"
                  : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-sm"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{item.question}</p>
                  <p className="mt-2 text-sm text-slate-500">
                    {item.answer ? item.answer : "No answer yet."}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500 ring-1 ring-slate-200">
                  #{item.id}
                </span>
              </div>
            </button>
          ))}
        </div>
      </Card>
    </section>
  );
}
