(function () {
    'use strict';
    var section=document.getElementById('all-themes');
    if(!section)return;
    var cards=Array.from(section.querySelectorAll('.article-card'));
    var query=document.getElementById('theme-query'),category=document.getElementById('theme-category'),more=document.getElementById('themes-more'),count=document.getElementById('theme-count');
    if(!query||!category||!more)return;
    var pageSize=12,limit=pageSize;
    section.querySelector('.theme-controls').hidden=false;
    function norm(s){return String(s).normalize('NFKC').toLowerCase();}
    function render(append){
        if(append!==true)limit=pageSize;
        var terms=norm(query.value).trim().split(/\s+/).filter(Boolean);
        var filtered=cards.filter(function(card){var slug=card.getAttribute('href').split('/').pop();return (!category.value||slug.startsWith(category.value+'-'))&&terms.every(function(t){return norm(card.textContent).includes(t);});});
        var visible=new Set(filtered.slice(0,limit));
        cards.forEach(function(card){card.hidden=!visible.has(card);});
        count.textContent=filtered.length?filtered.length+'件の記事':'該当する記事はありません 別の言葉で探してみてください';
        more.hidden=limit>=filtered.length;
        more.textContent='もっと見る（'+Math.min(limit,filtered.length)+' / '+filtered.length+'件）';
    }
    query.addEventListener('input',function(){render();});category.addEventListener('change',function(){render();});
    more.addEventListener('click',function(){var before=limit;limit+=pageSize;render(true);var shown=cards.filter(function(c){return !c.hidden;});if(shown[before])shown[before].focus();});
    render();
})();
