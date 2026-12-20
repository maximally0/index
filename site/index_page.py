from common import add, eyebrow, ARROW, UP, ROOT
import json
REPO='https://github.com/maximally0/index'

def add_index():
    db=json.loads((ROOT/'static/data/index.json').read_text(encoding='utf8'))
    add('/index/','Index','Index by Paramam — From zero to AI-native marketer',
        'Open-source skills for AI-native marketing. Try your first task in a chat, browse marketing workflows or install a pack in your favourite agent.',f"""
    <div class="ix" data-registry="/static/data/index.json">
    <section class="ixhero wrap">
      <div>{eyebrow('index v1 by paramam.')}
      <h1>From zero to<br><em>AI-native marketer.</em></h1>
      <p>Open-source skills for AI-native marketing. Turn sales calls into homepage copy, plan a SaaS launch or find where deals stall.</p>
      <div class="actions"><a class="btn primary" href="#start">Try your first skill {ARROW}</a><a class="btn outline" href="#catalogue">Browse {db['count']} entries</a></div></div>
      <figure><img src="/static/art/index-drawer.svg" width="670" height="552" fetchpriority="high" alt="An engraved card drawer with a sailing ship and a compass rose."></figure>
    </section>
    <nav class="ixnav" aria-label="Index sections"><div class="wrap">
    <a href="#catalogue">{db['count']} entries</a><a href="#packs">{len(db['packs'])} packs</a><a href="#install">Install</a><a href="#learn">Learn</a><a href="{REPO}">GitHub {UP}</a></div></nav>
    <section id="start" class="ixsection wrap split">
      <div>{eyebrow('01 / First task · No setup')}
      <h2>Try it in <em>your chat.</em></h2>
      <p>A skill is a set of instructions for doing one job well. It gives your AI a method and a way to check its work.</p>
      <p>An agent is an AI assistant that can work through steps and use tools you allow. You can try the same method in a normal chat by pasting it in.</p>
      <ol><li>Pick a task and copy the example.</li><li>Open a new chat in ChatGPT or Claude. Paste and send.</li><li>Check the result, then try it with your own details. Leave out private information.</li></ol></div>
      <div class="sample"><label for="demo">Choose a task</label>
      <select id="demo"><option value="first-headline">Write my homepage headline</option><option value="buyer-words">Understand my customers</option><option value="page-friction">Improve a signup page</option></select>
      <small>Sample brief</small><p id="brief"></p><small>What to look for</small><p id="expect"></p>
      <button class="btn primary" id="trycopy" disabled>Copy skill + example</button>
      <details><summary>Read or edit before copying</summary><textarea id="editable" aria-label="Skill instructions and sample brief" rows="10"></textarea></details></div>
    </section>
    <section class="ixsection inkwash" id="catalogue"><div class="wrap">
      {eyebrow('02 / The collection')}
      <h2>Find a <em>skill.</em></h2>
      <p class="ixlead">{db['bundledCount']} skills are ready to install. {len(db['external'])} more listings point to original projects. Search by task, tool or author.</p>
      <div id="featured" class="ixlinks"></div>
      <div class="ixfilters"><label>Search<input type="search" id="query" placeholder="Try pricing or SEO"></label>
      <label>Category<select id="cat"><option value="">All {len(db['categories'])} categories</option></select></label>
      <label>Level<select id="level"><option value="">Any level</option></select></label>
      <label>Setup<select id="mode"><option value="">Any setup</option><option>Bundled</option><option>Source only</option><option>Copy into chat</option><option>Instructions</option><option>Check tools</option><option>Scripts</option></select></label></div>
      <div class="status"><span role="status" id="count">Loading the collection…</span><button id="reset">Clear filters</button></div>
      <div id="results"></div><button class="btn outline" id="more" hidden>Show more</button>
      <noscript><a href="{REPO}/blob/main/docs/catalogue.md">Browse the complete text directory on GitHub</a></noscript>
    </div></section>
    <section id="packs" class="ixsection wrap">
      {eyebrow('03 / Curated workflows')}<h2>Start with a <em>pack.</em></h2>
      <p class="ixlead">Pick a goal. Each pack puts the skills in order and tells you what to bring.</p>
      <div id="packlist" class="packlist"></div>
    </section>
    <section class="ixsection ixinstall" id="install"><div class="wrap split">
      <div>{eyebrow('04 / Installation')}<h2>Make it <em>yours.</em></h2><p>Copying instructions works for one conversation. Installing a skill saves its files so a compatible agent can use it again in a project.</p>
      <p>Index is free. Your assistant or a connected service may charge for use. Keep passwords and private customer data out of prompts.</p>
      <a href="{REPO}/blob/main/docs/install.md" class="inline">Full guide and troubleshooting {UP}</a></div>
      <div id="platforms"></div></div>
    </section>
    <section class="ixsection wrap" id="learn">
      {eyebrow('05 / Practice')}<h2>Learn by <em>doing.</em></h2>
      <div id="stages"></div><a class="inline" href="{REPO}/blob/main/docs/learn.md">Learning paths by role {ARROW}</a>
    </section>
    <section class="ixend ixsection"><div class="wrap split"><h2>Share your <em>method.</em></h2>
      <div><p>Have a repeatable way to solve a niche marketing problem? Share the steps, an anonymised example and how you know it worked.</p>
      <div class="actions"><a href="{REPO}/blob/main/CONTRIBUTING.md" class="btn primary">Contribute a skill {UP}</a><a class="inline" href="{REPO}/blob/main/docs/agents.md">For agents {UP}</a></div></div></div></section>
    <dialog id="preview" aria-labelledby="ixname"><button class="dismiss" aria-label="Close preview">×</button><div id="detail"></div></dialog>
    <div id="toast" role="status"></div></div>
    """,kind='CollectionPage',scripts=('index',),css=('index',),closing='')


