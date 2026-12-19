/* Number Quest - course registry. New topics add chapters here without changing the map or engine. */
(function () {
  'use strict';
  const NQ = (window.NQ = window.NQ || {});
  const topics = [];
  const chapters = [];

  NQ.content = {
    registerTopic: function (topic) {
      if (!topic || !topic.id) return;
      if (!topics.some(function (t) { return t.id === topic.id; })) topics.push(topic);
    },
    registerChapter: function (chapter) {
      if (!chapter || !chapter.id) return;
      const i = chapters.findIndex(function (c) { return c.id === chapter.id; });
      if (i >= 0) chapters[i] = chapter;
      else chapters.push(chapter);
    },
    listTopics: function () {
      return topics.slice();
    },
    listChapters: function () {
      return chapters.slice().sort(function (a, b) { return a.order - b.order; });
    },
    getChapter: function (id) {
      return chapters.find(function (c) { return c.id === id; }) || null;
    },
    indexOf: function (id) {
      return NQ.content.listChapters().findIndex(function (c) { return c.id === id; });
    },
    previousChapter: function (id) {
      const list = NQ.content.listChapters();
      const i = list.findIndex(function (c) { return c.id === id; });
      return i > 0 ? list[i - 1] : null;
    },
    nextChapter: function (id) {
      const list = NQ.content.listChapters();
      const i = list.findIndex(function (c) { return c.id === id; });
      return i >= 0 && i < list.length - 1 ? list[i + 1] : null;
    }
  };
})();
