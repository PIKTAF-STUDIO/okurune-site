/* Browser and Node share the same pure recommendation rules. */
(function (root, factory) {
    var api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.GiftEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';
    var FOOD = ['sweets', 'food', 'drink', 'alcohol'];
    var INTERESTS = {beauty:['cosmetics','skincare','haircare'], fashion:['fashion','accessory','bag'], sweets:FOOD, relaxing:['bath','fragrance','health'], hobby:['toy','outdoor','gadget','stationery'], interior:['interior','kitchen'], practical:['kitchen','stationery','bag','gadget','health'], experience:['experience','catalog']};
    var SCENES = {birthday:'誕生日', gift:'プレゼント交換', thanks:'お礼', anniversary:'記念日', wedding:'結婚祝い', birth:'出産祝い', newHome:'新築・引っ越し祝い', schoolEntry:'入学祝い', graduation:'卒業・就職祝い', parentsDay:'母の日・父の日', keirou:'敬老の日', christmas:'クリスマス', souvenir:'手土産', uchiwai:'内祝い', senbetsu:'退職祝い'};
    var FAMILIES = {birth:['baby','toy','catalog','towel'], wedding:['food','sweets','drink','alcohol','catalog','kitchen','gadget','flower','towel','memory'], newHome:['food','sweets','drink','alcohol','catalog','kitchen','gadget','flower','towel'], uchiwai:['food','sweets','drink','alcohol','catalog','kitchen','towel','cleaning'], souvenir:['food','sweets','drink','alcohol','catalog','kitchen','towel','stationery'], schoolEntry:['stationery','bag','gadget','catalog'], graduation:['stationery','bag','gadget','catalog','fashion','accessory','flower']};
    var DIRECTIONS = [
        {id:'classic',title:'はずさない上品ギフト',emoji:'🎁',desc:'いつもの暮らしで使えるものを 少し上質に'},
        {id:'exciting',title:'開けた瞬間ときめくギフト',emoji:'🎉',desc:'色やかたちに楽しさがある 贈る瞬間も印象に残る一品'},
        {id:'relaxing',title:'ほっとひと息つけるギフト',emoji:'🛁',desc:'忙しい毎日に 自分をいたわる時間を'},
        {id:'stylishPractical',title:'センスが伝わる実用ギフト',emoji:'☕',desc:'見た目も使い心地も大切に 毎日手に取りたくなるものを'},
        {id:'casual',title:'気軽に楽しめるプチ贅沢',emoji:'🌷',desc:'気負わず受け取れて 暮らしが少し楽しくなるものを'},
        {id:'memorable',title:'思い出に残る特別ギフト',emoji:'💎',desc:'相手の好きなことや 一緒に過ごす時間を大切に'}
    ];
    function norm(s) { return String(s || '').normalize('NFKC').toLowerCase().replace(/[\s・／/＿_－\-、。()[\]【】]/g,''); }
    function identity(it) { return it.identityKey || norm((it.name || '').replace(new RegExp('^'+String(it.brand || '').replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),'')); }
    function unique(items) { var seen = new Set(); return items.filter(function(it){ var k=identity(it); if(seen.has(k))return false;seen.add(k);return true; }); }
    function isFood(it) { return it.food === true || FOOD.includes(it.category); }
    function eligible(it) { return (!it.recommendationStatus || it.recommendationStatus==='eligible') && it.image && (it.rakuten || it.amazon) && it.price > 0 && !/\uFFFD/.test(it.name+' '+it.brand); }
    function family(it) { var t=it.name+' '+it.desc;
        if(/タオル|ハンカチ/.test(t)) return 'towel';
        if(/洗剤|スポンジ/.test(it.name)) return 'cleaning';
        if(/フォトフレーム|写真立て/.test(it.name)) return 'memory';
        return it.category;
    }
    function matches(it, f) {
        if (!eligible(it)) return false;
        f=f||{};
        if(f.recommend && it.category==='other') return false;
        var text=it.name+' '+it.brand, scenes=it.scenes||[], ages=it.ages||[], gender=it.gender||'unisex';
        if(f.min != null && it.price < Number(f.min) || f.max != null && it.price > Number(f.max))return false;
        if(f.gender && f.gender!=='anyone' && f.gender!=='kids' && gender!=='unisex' && gender!==f.gender)return false;
        if(f.age && ages.length && !ages.includes(f.age))return false;
        if((f.gender==='kids' || f.age==='10s') && it.category==='alcohol')return false;
        if(f.age==='10s' && f.scene!=='birth' && /乳児|幼児|新生児|赤ちゃん|ベビー/.test(text) && !/小学生|中学生|高校生|10代/.test(text))return false;
        if(f.gender==='kids') {
            if(f.age && f.age!=='10s')return false;
            if(['parentsDay','keirou'].includes(f.scene))return false;
            if(!['kids','baby'].includes(gender) && !/子供|子ども|キッズ|おもちゃ|玩具|絵本|小学生/.test(text))return false;
        }
        if(f.recommend && f.scene!=='birth' && (it.category==='baby' || gender==='baby' || /出産祝い|おむつケーキ|新生児/.test(it.name)))return false;
        if(f.recommend && /香典返し|御供|お供え|法要|弔事/.test(it.name))return false;
        if(f.scene==='birth' && !['baby','catalog'].includes(it.category) && !/ベビー|赤ちゃん|新生児|おむつ|おくるみ|スタイ|歯固め|ラトル|ガラガラ/.test(text))return false;
        if(f.scene) {
            if(!scenes.includes(f.scene))return false;
            if(FAMILIES[f.scene] && ['cosmetics','skincare','fragrance','haircare'].includes(it.category))return false;
            if(FAMILIES[f.scene] && !FAMILIES[f.scene].includes(family(it)))return false;
        }
        if(f.category && it.category!==f.category)return false;
        if(f.interest && f.interest!=='unknown' && !(INTERESTS[f.interest]||[]).includes(it.category) && !(it.interests||[]).includes(f.interest))return false;
        if(f.food==='food' && !isFood(it) || f.food==='nonFood' && isFood(it))return false;
        if(f.food==='personalized' && !/名入れ|名前入り|刻印|オーダーメイド/.test(text+' '+(it.feature||[]).join(' ')))return false;
        if(f.food==='excludeCatalog' && it.category==='catalog' || f.food==='catalogOnly' && it.category!=='catalog')return false;
        var avoids=f.avoid||[];
        if(avoids.includes('food') && isFood(it))return false;
        if(avoids.includes('scent') && (['fragrance','bath','cosmetics','skincare','haircare'].includes(it.category)||/アロマ|香り|お香/.test(text)))return false;
        if(avoids.includes('size') && ['fashion','accessory'].includes(it.category))return false;
        if(avoids.includes('decor') && ['interior','flower'].includes(it.category))return false;
        if(avoids.includes('bulky') && (['interior','gadget','outdoor'].includes(it.category)||/鍋|大容量|クッション/.test(text)))return false;
        if(f.q && !f.q.trim().split(/\s+/).every(function(q){return norm(text+' '+it.desc+' '+(it.feature||[]).join(' ')).includes(norm(q));}))return false;
        return true;
    }
    function filter(items,f){return unique(items.filter(function(it){return matches(it,f);}));}
    function draw(items,n,rng){rng=rng||Math.random;var pool=unique(items).slice();for(var i=pool.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var t=pool[i];pool[i]=pool[j];pool[j]=t;}return pool.slice(0,n);}
    function diagnose(f){
        var scores={};DIRECTIONS.forEach(function(d){scores[d.id]=0;});
        function add(values){Object.keys(values).forEach(function(k){scores[k]+=values[k];});}
        add(({safe:{classic:5,stylishPractical:2},stylish:{stylishPractical:5,exciting:2},special:{memorable:5,exciting:2},lowBurden:{casual:5,classic:1},treat:{relaxing:4,stylishPractical:3},visual:{exciting:5,stylishPractical:2}})[f.intent]||{});
        add(({beauty:{stylishPractical:3,relaxing:1},fashion:{stylishPractical:3,exciting:1},sweets:{casual:3,classic:1},relaxing:{relaxing:4},hobby:{memorable:3,exciting:1},interior:{stylishPractical:3,memorable:1},practical:{stylishPractical:4,classic:1},experience:{memorable:4},unknown:{classic:2}})[f.interest]||{});
        if(['wedding','birth','uchiwai'].includes(f.scene))add({classic:3,stylishPractical:1});
        else if(['birthday','anniversary','christmas'].includes(f.scene))add({memorable:2,exciting:1});
        else if(['thanks','gift'].includes(f.scene))add({casual:2});else add({classic:1});
        if(f.closeness==='formal')add({classic:3});
        if(f.closeness==='inner')add({memorable:2});
        if(f.closeness==='casual')add({casual:2});
        (f.avoid||[]).forEach(function(a){add(({food:{casual:-2},scent:{relaxing:-2},size:{stylishPractical:1,classic:1},decor:{stylishPractical:1},bulky:{casual:1}})[a]||{});});
        return DIRECTIONS.slice().sort(function(a,b){return scores[b.id]-scores[a.id];})[0];
    }
    function recommend(items,f,n){
        return filter(items,Object.assign({},f,{recommend:true})).map(function(it){
            var t=it.name+' '+(it.feature||[]).join(' '),score=Math.min(Number(it.evidence)||0,5);
            if(f.intent==='lowBurden')score+=Math.max(0,5-it.price/1000);
            if(f.intent==='safe'||f.closeness==='formal')score+=/定番|タオル|ハンカチ|上質/.test(t)?4:0;
            if(f.intent==='stylish'||f.intent==='visual')score+=/おしゃれ|デザイン|かわいい|センス|高見え/.test(t)?4:0;
            if(f.intent==='special'||f.closeness==='inner')score+=/名入れ|刻印|ペア|限定/.test(t)?4:0;
            if(f.intent==='treat')score+=['bath','health','skincare','fragrance'].includes(it.category)?4:0;
            return {it:it,score:score};
        }).sort(function(a,b){return b.score-a.score;}).slice(0,n||12).map(function(x){return x.it;});
    }
    return {norm:norm,identity:identity,unique:unique,eligible:eligible,isFood:isFood,matches:matches,filter:filter,draw:draw,diagnose:diagnose,recommend:recommend,scenes:SCENES,interests:INTERESTS};
});
