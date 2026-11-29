const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const site = 'http://localhost:3000';
const tile = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR2sAAAAASUVORK5CYII=', 'base64');
const screens = [
  [320,720], [375,760], [390,844], [430,932], [600,900], [768,1024], [820,1080],
  [1024,768], [1280,800], [1440,900], [1920,1080], [844,390], [1024,600],
];
function fixtures({ role, long = false }) {
  const state = { pct:76, online:true, seen:new Date(Date.now()-19000).toISOString(), hold:false, streams:[], petRequests:0 };
  window.uiQa = state;
  const title = long ? 'Luna'.repeat(17) + ' del Parque' : 'Luna';
  const player = {
    id:'qa-pet', name:title, species:'dog', breed:'Caniche', deviceId:'qa-device',
    photoUrl:'/images/pet-dog.png', role,
  };
  const other = {
    ...player, id:'qa-other', name:'Bruna', deviceId:null, role:'viewer',
    ownerName:'Marina QA', expiresAt:new Date(Date.now()+300000).toISOString(),
  };
  const shared = role === 'owner' ? [other] : [{...player, ownerName:'Marina QA', expiresAt:null},other];
  const devices = [
    { deviceId:'qa-device', name:long ? 'UnidadBLE'.repeat(12) : 'Collar de Luna', online:true, petId:'qa-pet', lastSeenAt:state.seen },
    { deviceId:'qa-free', name:'Collar disponible', online:false, petId:null, lastSeenAt:null },
  ];
  if (role) sessionStorage.setItem('sdtp-session:/api/v1', JSON.stringify({token:'fixture-ui',expiresAt:Date.now()+600000}));
  else sessionStorage.removeItem('sdtp-session:/api/v1');
  const actualFetch = window.fetch.bind(window);
  const json = (body,code=200) => new Response(JSON.stringify(body),{status:code,headers:{'Content-Type':'application/json'}});
  const paged = (items,url) => {
    const page = Number(url.searchParams.get('page') || 1), limit = Number(url.searchParams.get('limit') || 20);
    return json({data:items.slice((page-1)*limit,page*limit),meta:{page,limit,total:items.length}});
  };
  const status = () => ({
    deviceId:'qa-device', online:state.online, lastSeenAt:state.seen,
    dps:{location:{value:{lat:-38.0001,lon:-57.5351,fix:'3d'}}, ...(state.pct !== null && { battery_pct:{value:state.pct} })},
  });
  state.update = (pct,online) => {
    state.pct=pct; state.online=online;
    for (const controller of state.streams) {
      const event = online ? 'device.online' : 'device.offline';
      controller.enqueue(new TextEncoder().encode('event: '+event+'\ndata: '+JSON.stringify({deviceId:'qa-device',ts:state.seen})+'\n\n'));
      controller.enqueue(new TextEncoder().encode('event: device.report\ndata: '+JSON.stringify({
        deviceId:'qa-device',ts:state.seen,dps:{battery_pct:pct},
      })+'\n\n'));
    }
  };
  window.fetch = async (input,init={}) => {
    const url=new URL(input instanceof Request ? input.url : input, location.href);
    const path=url.pathname;
    if (path === '/api/v1/auth/me') return json({id:'qa-user', name:long ? 'Valentina'.repeat(10)+' Rodriguez' : 'Valentina Rodríguez',email:long ? 'valentina'.repeat(12)+'@example.test' : 'valentina@example.test'});
    if (path === '/api/v1/capabilities') return json({apiVersion:'1',variants:['sharing-roles']});
    if (path === '/api/v1/pets' && init.method === 'POST') {
      return json({
        code:'VALIDATION_ERROR', detail:'Revisá los campos de la mascota.',
        errors:[{field:'name',message:'El nombre de prueba ya está en uso.'}],
      },400);
    }
    if (path === '/api/v1/pets' || path === '/api/v1/pets/shared') {
      if (path === '/api/v1/pets') state.petRequests++;
      await new Promise(resolve=>setTimeout(resolve,state.hold ? 1000 : 15));
      return paged(path.endsWith('/shared') ? shared : [player, other],url);
    }
    if (path === '/api/v1/pets/qa-pet') return json(player);
    if (path === '/api/v1/pets/qa-other') return json(other);
    if (path.endsWith('/shares')) return json([{
      id:'qa-share',userId:'qa-guest',userName:long ? 'Invitada'.repeat(9) :'Marina QA',
      userEmail:long ? 'invitada'.repeat(12)+'@example.test':'marina@example.test',
      role:'caregiver',expiresAt:new Date(Date.now()+300000).toISOString(),
    }]);
    if (path === '/api/v1/devices') return paged(devices,url);
    if (path === '/api/v1/embed-token') return json({token:'fixture-embed'});
    if (path === '/v1/embed/devices') return json({items:devices.map(d=>({...d,productId:'ob.lora.unit'}))});
    if (path === '/v1/embed/devices/qa-device/status') return json(status());
    if (path === '/v1/embed/stream') {
      const stream = new ReadableStream({start(controller) {
        state.streams.push(controller);
        init.signal?.addEventListener('abort',()=>{
          state.streams=state.streams.filter(item=>item!==controller);
          controller.error(new DOMException('Aborted','AbortError'));
        },{once:true});
      }});
      return new Response(stream,{headers:{'Content-Type':'text/event-stream'}});
    }
    return actualFetch(input, init);
  };
}
function inspect() {
  const max = document.documentElement.clientWidth;
  const depth = document.documentElement.scrollWidth;
  const selectors = [
    '.header-inner,.brand,.account-link,.auth-header,.auth-grid,.auth-card,.auth-story',
    '.nav-inner,.mobile-nav,.page-heading,.profile-layout,.profile-item,.section-heading',
    '.panel,.pet-grid,.pet-card,.shared-card,.share-row,.share-person,.device-panel,.device-list li',
    '.detail-grid,.pagination,dialog[open],.modal-title,.modal-actions,fieldset,select,input,a.button,button',
  ].join(',');
  const issues = [...document.querySelectorAll(selectors)].flatMap(node=>{
    if (node.closest('.leaflet-container')) return [];
    const bounds=node.getBoundingClientRect(), style=getComputedStyle(node);
    if (!bounds.width || !bounds.height || style.visibility==='hidden') return [];
    const off = Math.ceil(Math.max(bounds.right-max, -bounds.left));
    const inner = node.clientWidth && node.scrollWidth - node.clientWidth;
    if (off <=1 && (inner <= 2 || node.matches('input,select'))) return [];
    return [{
      el:node.tagName.toLowerCase()+'.'+[...node.classList].slice(0,2).join('.'), off, inner,
    }];
  }).sort((a,b)=>Math.max(b.off,b.inner)-Math.max(a.off,a.inner)).slice(0,5);
  return { extra: depth-max, issues };
}
function contrast(selector) {
  const colors = (css) => css.match(/[\d.]+/g).slice(0,3).map(Number);
  const luminance = (rgb) => rgb.map((part) => {
    const value = part / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }).reduce((total, part, i) => total + part * [0.2126, 0.7152, 0.0722][i], 0);
  const text = document.querySelector(selector);
  let surface = text;
  while (surface && getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') {
    surface = surface.parentElement;
  }
  const foreground = luminance(colors(getComputedStyle(text).color));
  const background = luminance(colors(getComputedStyle(surface || document.body).backgroundColor));
  return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
}

async function verifyKeyboardAndRefresh(page) {
  const mobileSizes = [[320,720], [390,844], [667,375]];
  for (const [width, height] of mobileSizes) {
    await page.setViewportSize({ width, height });
    assert.equal(await page.locator('.header').getByRole('link', { name: 'Mi cuenta' }).count(), 1);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    const visible = await page.evaluate(() => {
      const bar = document.querySelector('.mobile-nav').getBoundingClientRect();
      const footer = document.querySelector('.footer').getBoundingClientRect();
      return bar.height > 0 && footer.bottom <= bar.top + 1;
    });
    assert.ok(visible, 'La navegación no debe tapar el final del contenido a ' + width + ' px');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement.id === 'contenido');

  await page.locator('.ob-pin').waitFor();
  const requested = await page.evaluate(() => {
    window.uiQa.hold = true;
    window.uiQa.pane = document.querySelector('.leaflet-map-pane');
    const previous = window.uiQa.petRequests;
    window.dispatchEvent(new Event('focus'));
    return previous;
  });
  await page.waitForFunction((previous) => window.uiQa.petRequests > previous, requested);
  assert.equal(await page.locator('.loading').count(), 0);
  assert.ok(await page.evaluate(() => window.uiQa.pane === document.querySelector('.leaflet-map-pane')));
  await page.evaluate(() => { window.uiQa.hold = false; });

  const trigger = page.getByRole('button', { name:'Agregar mascota', exact:true }).first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  const name = dialog.getByLabel('Nombre', { exact:true });
  await name.fill('Prueba QA');
  await dialog.getByRole('button', { name:'Agregar mascota' }).click();
  await dialog.getByRole('alert').waitFor();
  await page.waitForFunction(() => document.querySelector('dialog input[name=name]').getAttribute('aria-invalid') === 'true');
  assert.match(await name.getAttribute('aria-describedby'), /-error-/);
  await dialog.getByText('Nombre: El nombre de prueba ya está en uso.', { exact:true }).waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.ok(await trigger.evaluate((node) => node === document.activeElement));
  console.log('OK teclado, enlace de cuenta, navegación inferior, errores del formulario y refresco sin parpadeo');
}

async function verifyTelemetry(page) {
  for (const colorScheme of ['light','dark']) {
    await page.emulateMedia({colorScheme});
    const ratios = [];
    for (const [pct,level] of [[76,'Alta'],[30,'Media'],[12,'Baja'],[0,'Baja'],[null,null],[101,null]]) {
      await page.waitForFunction(() => window.uiQa.streams.length > 0);
      await page.evaluate(({pct, online}) => window.uiQa.update(pct, online),{pct,online:pct!==12});
      const text = level ? pct + '%' : 'Sin datos';
      await page.waitForFunction((expected) => document.querySelector('.ob-battery')?.textContent.trim() === expected,text);
      assert.equal(await page.locator('.battery-level').count(), level ? 1 : 0);
      if (level) assert.equal(await page.locator('.battery-level').textContent(), level);
      const ratio = await page.evaluate(contrast, '.ob-battery');
      assert.ok(ratio >= 4.5, 'Contraste de batería ' + ratio + ' en ' + colorScheme);
      ratios.push(ratio.toFixed(2));
      const connection = pct === 12 ? 'Fuera de línea' : 'En línea';
      await page.getByText(connection,{exact:true}).waitFor();
      assert.ok(await page.evaluate(contrast, '.ob-badge') >= 4.5);
      assert.ok(await page.locator('.profile-status time[datetime]').count());
    }
    console.log('OK telemetría ' + colorScheme + ', contraste ' + ratios.join('/'));
  }
  await page.getByRole('button',{name:'Bruna',exact:true}).click();
  await page.getByText('Sin dispositivo',{exact:true}).waitFor();
  assert.equal(await page.locator('.ob-battery, .profile-status time[datetime]').count(),0);
  assert.ok(await page.getByText('Sin datos',{exact:true}).count());
}

async function main() {
  const executablePath = process.env.MAP_TEST_BROWSER_PATH;
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : process.platform === 'win32' ? { channel:'msedge' } : {}),
    headless:true,
  });
  let checked = 0;
  async function context(role, long = false) {
    const ctx = await browser.newContext({viewport:{width:1280,height:800}});
    await ctx.addInitScript(fixtures,{role,long});
    await ctx.route('https://tile.openstreetmap.org/**',route =>
      route.fulfill({status:200,body:tile,contentType:'image/png'}),
    );
    return ctx;
  }
  async function scan(page,label) {
    for (const [width,height] of screens) {
      await page.setViewportSize({width,height});
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const row = await page.evaluate(inspect);
      assert.ok(row.extra <= 1 && !row.issues.length, label + ' ' + width + ' × ' + height + ' ' + JSON.stringify(row));
      checked++;
    }
    console.log('OK ' + label + ' en ' + screens.length + ' vistas');
  }
  const go = (page,path) => page.goto(site+path,{timeout:90000});
  try {
    const guest = await context(null);
    const auth = await guest.newPage();
    await go(auth,'/login');
    await auth.locator('form').waitFor();
    await scan(auth,'inicio de sesión');
    await go(auth,'/registro');
    await auth.locator('form').waitFor();
    await scan(auth,'registro');
    const password = auth.getByLabel('Contraseña',{exact:true});
    assert.ok(await password.getAttribute('aria-describedby'));
    await auth.getByRole('button',{name:'Mostrar contraseña'}).click();
    assert.equal(await password.getAttribute('type'),'text');
    await auth.getByRole('button',{name:'Ocultar contraseña'}).click();
    assert.equal(await password.getAttribute('type'),'password');
    assert.equal(await auth.locator('head link[rel=icon]').getAttribute('href'),'/favicon.ico');
    const favicon = await auth.request.get(site+'/favicon.ico');
    assert.equal(favicon.status(),200);
    assert.match(favicon.headers()['content-type'],/^image\//);
    await guest.close();

    for (const role of ['owner','caregiver','viewer']) {
      const ctx = await context(role);
      try {
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        for (const [url,label,locator] of [
          ['/','panel','.profile-panel'],
          ['/mascotas','mascotas',role==='owner'?'.pet-card':'.empty'],
          ['/mascotas/qa-pet','ficha','#ficha'],
          ['/dispositivos','dispositivos','.device-list'],
          ['/compartidas','compartidas','.shared-card'],
          ['/cuenta','cuenta','.account-panel'],
        ]) {
          await go(page,url);
          await page.locator(locator).first().waitFor({timeout:45000});
          if (label === 'panel') {
            assert.equal(await page.getByRole('button',{name:'Hacer sonar'}).count(), role === 'viewer' ? 0 : 1);
            assert.equal(await page.getByRole('button',{name:'Compartir acceso'}).count(), role === 'owner' ? 1 : 0);
          }
          await scan(page,role+' '+label);
        }
        if (role === 'owner') {
          await go(page,'/mascotas/qa-pet');
          for (const trigger of [
            'Agregar mascota','Editar','Eliminar mascota','Compartir acceso','Hacer sonar','Frecuencia de reporte',
          ]) {
            await page.getByRole('button',{name:trigger,exact:true}).first().click();
            const dialog = page.getByRole('dialog');
            await dialog.waitFor();
            await scan(page,'diálogo '+trigger);
            if (trigger === 'Compartir acceso') {
              await page.setViewportSize({ width:320, height:520 });
              const permission = dialog.getByRole('combobox',{ name:'Permiso', exact:true });
              assert.deepEqual(await permission.locator('option').allTextContents(),['Observador','Cuidador']);
              assert.ok(await permission.getAttribute('aria-describedby'));
              const submit = dialog.locator('button.primary');
              await submit.focus();
              assert.ok(await submit.evaluate((button) => {
                const box = button.getBoundingClientRect();
                const viewport = button.closest('dialog').getBoundingClientRect();
                return box.top >= viewport.top - 1 && box.bottom <= viewport.bottom + 1;
              }));
            }
            await page.keyboard.press('Escape');
            await dialog.waitFor({state:'detached'});
          }
        }
        assert.deepEqual(errors,[]);
      } finally {
        await ctx.close();
      }
    }

    const long = await context('owner',true);
    try {
      const page = await long.newPage();
      for (const [url,label,locator] of [
        ['/','panel','.profile-panel'],
        ['/mascotas/qa-pet','ficha','#ficha'],
        ['/dispositivos','dispositivos','.device-list'],
        ['/cuenta','cuenta','.account-panel'],
      ]) {
        await go(page,url);
        await page.locator(locator).first().waitFor();
        await scan(page,label+' con textos largos');
        if (label==='dispositivos') {
          await page.getByRole('button',{name:'Desvincular',exact:true}).first().click();
          await page.getByRole('dialog').waitFor();
          await scan(page,'diálogo desvincular con texto largo');
          await page.keyboard.press('Escape');
        }
      }
      await go(page,'/');
      await page.locator('.profile-panel').waitFor();
      await verifyKeyboardAndRefresh(page);
      await verifyTelemetry(page);
    } finally {
      await long.close();
    }
    console.log(checked+' comprobaciones de pantalla y viewport correctas.');
  } finally {
    await browser.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
