/* Decap's supported custom preview API. Settings still use native CMS widgets. */
(function () {
  if (!window.CMS || typeof createClass !== 'function' || typeof h !== 'function') return;
  const bounded = (value, min, max, fallback) => {
    if (value === undefined || value === null || value === '') return fallback;
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  };
  const HomePreview = createClass({
    render: function () {
      const raw = this.props.entry.getIn(['data']);
      const data = raw && typeof raw.toJS === 'function' ? raw.toJS() : (raw || {});
      const works = Array.isArray(data.works) ? data.works : [];
      const home = data.homepage || {};
      const featured = works.find(w => w.featured && w.image) || works.find(w => w.image);
      const heroPath = home.hero_image || (featured && featured.image);
      const heroWork = works.find(w => w.image === heroPath);
      const heroLabel = heroWork ? heroWork.title || 'Praca wyróżniona' : home.hero_image ? 'Wybrane zdjęcie' : 'Brak pracy wyróżnionej';
      const aboutWork = works[2] && works[2].image ? works[2] : featured;
      const asset = path => {
        if (!path) return '';
        try { const result = this.props.getAsset(path); return result ? result.toString() : path; }
        catch (_) { return path; }
      };
      const frame = (path, prefix, ratio, alt) => {
        const x = bounded(home[prefix + '_x'], 0, 100, 50);
        const y = bounded(home[prefix + '_y'], 0, 100, 50);
        const zoom = bounded(home[prefix + '_zoom'], 100, 250, 100) / 100;
        const pos = x + '% ' + y + '%';
        return h('div', {style: {width:'100%', aspectRatio:ratio, overflow:'hidden', background:'#e1d9cd'}},
          path ? h('img', {src:asset(path),alt:alt,style:{display:'block',width:'100%',height:'100%',objectFit:'cover',objectPosition:pos,transformOrigin:pos,transform:'scale('+zoom+')'}})
          : h('p', {style:{padding:'16px'}}, 'Wybierz zdjęcie'));
      };
      const label = (title, subtitle) => h('div', {style:{margin:'24px 0 10px'}},
        h('h2',{style:{fontFamily:'Georgia, serif',fontSize:'24px',margin:'0 0 6px',fontWeight:400}},title),
        h('p',{style:{margin:0,fontSize:'12px',color:'#777067'}},subtitle));
      return h('div',{style:{background:'#f1ece4',color:'#201e1b',padding:'24px',fontFamily:'Arial, sans-serif',minHeight:'100vh'}},
        h('h1',{style:{fontFamily:'Georgia, serif',fontWeight:400,fontSize:'30px',margin:'0 0 8px'}},'OFFPLAN. — podgląd'),
        h('p',{style:{fontSize:'13px',lineHeight:1.55,margin:0}},'Kadry aktualizują się podczas edycji. Proporcje na stronie zależą od rozmiaru ekranu. Zdjęcie HERO jest ukryte w wersji telefonicznej.'),
        label('HERO',heroLabel),
        frame(heroPath,'hero','1 / 1',heroLabel),
        label('About','Kadr obok tekstu na komputerze'),
        frame(home.about_image || (aboutWork && aboutWork.image),'about','2.6 / 1','About'),
        label('Works','Zdjęcia prac pozostają nieskadrowane'),
        h('div',{style:{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'18px'}},
          works.map((work,i)=>h('div',{key:work.slug||i},work.image?h('img',{src:asset(work.image),alt:work.title||'',style:{display:'block',width:'100%',height:'auto'}}):null,
            h('p',{style:{fontFamily:'Georgia, serif',fontSize:'16px',margin:'8px 0 3px'}},work.title||'Untitled'),
            h('p',{style:{fontSize:'11px',margin:0,color:'#777067'}},work.dimensions||'')))));
    }
  });
  CMS.registerPreviewTemplate('works',HomePreview);
})();
