/* 纯函数供页面与离线测试共用。 */
function scoreAnswers(questions, answers) {
  return questions.reduce(function(n,q,i){return n + (answers[i] === q.a ? 1 : 0)},0);
}
function nextWrong(previous, questions, answers, bank) {
  const set = new Set(previous);
  questions.forEach(function(q,i){
    if (answers[i] === undefined) return;
    if (answers[i] === q.a) set.delete(bank.indexOf(q));
    else set.add(bank.indexOf(q));
  });
  return Array.from(set).filter(function(i){return i >= 0 && i < bank.length});
}
function filterCards(cards, tag, query) {
  const q = query.trim().toLowerCase();
  return cards.filter(function(c){
    return (tag === '全部' || c.tag === tag) &&
      (c.title + c.brief + c.body).toLowerCase().includes(q);
  });
}
if (typeof module !== 'undefined' && module.exports) module.exports={scoreAnswers,nextWrong,filterCards};
