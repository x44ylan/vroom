// Bolt-on extensions for the IS300. Weight and drag are rough example values for a car like this one.
export const BASE_CD = 0.28;
export const BASE_CLEARANCE = 135; // mm, lowest point of the stock body
export const ADDON_GROUPS = ['Aero', 'Stance and looks', 'Practical'];

export const ADDONS = [
  {
    id: 'lip', group: 'Aero', name: 'Front lip', weight: 3, cd: -0.004,
    what: 'A thin blade under the front bumper. It stops some air from slipping under the car, so the nose lifts less at speed.',
    catch: 'It hangs below the bumper right at the front, so steep driveways catch it first.',
    zh: {
      name: '前唇',
      what: '前唇是前保险杠下方的一块薄板。它能挡住一部分流向车底的空气，减小高速行驶时车头受到的升力。',
      catch: '前唇位于车头最前端，比保险杠更低，驶上陡坡时容易先刮到地面。',
    },
  },
  {
    id: 'skirts', group: 'Aero', name: 'Side skirts', weight: 6, cd: -0.002, lowest: 100,
    what: 'Panels along the bottom of the doors. They block air from rushing in under the sides of the car.',
    catch: 'They sit close to the ground and crack easily on high kerbs.',
    zh: {
      name: '侧裙',
      what: '侧裙是沿车门下缘安装的挡板，能减少从车身两侧涌入车底的空气。',
      catch: '侧裙离地很近，碰上较高的路缘石时容易开裂。',
    },
  },
  {
    id: 'diffuser', group: 'Aero', name: 'Rear diffuser', weight: 4, cd: -0.003,
    what: 'Fins under the rear bumper. They let the fast air under the car slow down gently as it leaves, which pulls the back down a little.',
    catch: 'Under a road car with a bumpy floor the effect is small.',
    conflicts: { hitch: 'A diffuser and a tow hitch need the same space under the rear bumper.' },
    zh: {
      name: '后扩散器',
      what: '后保险杠下方的导流鳍片让车底的高速气流在离开车尾时逐渐减速，从而给车尾增加少许下压力。',
      catch: '普通家用车的底部通常不够平整，扩散器的效果有限。',
      conflicts: { hitch: '后扩散器和拖车钩都需要占用后保险杠下方的同一处空间。' },
    },
  },
  {
    id: 'wing', group: 'Aero', name: 'Rear wing', weight: 7, cd: 0.012,
    what: 'An upside-down aeroplane wing. Moving air pushes it down, pressing the rear tyres into the road for more grip.',
    catch: 'It adds drag all the time but only helps at high speed. Below about 100 km/h you will barely feel it.',
    zh: {
      name: '尾翼',
      what: '尾翼就像倒过来的飞机机翼。气流给它施加向下的力，让后轮更紧地压住路面，提升抓地力。',
      catch: '行驶时尾翼会一直增加风阻，但只有在高速下才明显起作用。时速低于约 100 公里时，几乎感觉不到它带来的好处。',
    },
  },
  {
    id: 'lowering', group: 'Stance and looks', name: 'Lowering springs', weight: 0, cd: -0.006, ride: -40,
    what: 'Shorter, stiffer springs drop the body about 40 mm. The car sits lower and leans less in corners.',
    catch: 'The ride gets firmer, and speed bumps and car park ramps become a problem.',
    zh: {
      name: '短弹簧',
      what: '换上更短、更硬的弹簧后，车身会降低约 40 毫米，转弯时的侧倾也会减小。',
      catch: '乘坐时会感觉更颠，经过减速带和停车场坡道时也更容易托底。',
    },
  },
  {
    id: 'tint', group: 'Stance and looks', name: 'Window tint', weight: 0, cd: 0,
    what: 'A dark film on the windows. It keeps the cabin cooler and blocks most UV light.',
    catch: 'Many countries limit how dark the front windows can be, and it is harder to see out at night.',
    zh: {
      name: '车窗贴膜',
      what: '贴在车窗上的深色薄膜能让车内更凉爽，还能阻挡大部分紫外线。',
      catch: '许多国家对前排车窗的透光率有规定。贴膜太深，夜间也更难看清车外。',
    },
  },
  {
    id: 'roofbox', group: 'Practical', name: 'Roof box', weight: 20, cd: 0.04,
    what: 'A pod on roof bars that adds room for luggage.',
    catch: 'It catches a lot of air, so fuel use rises at highway speed. The car is also taller, so watch car park height limits.',
    zh: {
      name: '车顶行李箱',
      what: '装在车顶横杆上的储物箱，能为行李提供额外空间。',
      catch: '车顶行李箱会大幅增加风阻，高速行驶时油耗随之上升。整车也变高了，进停车场时要留意限高。',
    },
  },
  {
    id: 'hitch', group: 'Practical', name: 'Tow hitch', weight: 18, cd: 0.002,
    what: 'A bar and ball at the back that let the car pull a small trailer.',
    catch: 'It adds weight at the very back of the car.',
    conflicts: { diffuser: 'A tow hitch and a diffuser need the same space under the rear bumper.' },
    zh: {
      name: '拖车钩',
      what: '车尾的牵引杆和球头可以连接小型挂车，让汽车牵引它行驶。',
      catch: '拖车钩会增加车尾最末端的重量。',
      conflicts: { diffuser: '拖车钩和后扩散器都需要占用后保险杠下方的同一处空间。' },
    },
  },
];
export const ADDON_BY_ID = Object.fromEntries(ADDONS.map(a => [a.id, a]));
export const ADDON_BY_ID_ZH = Object.fromEntries(ADDONS.map(a => [a.id, { ...a, ...a.zh }]));

const GARAGE_KEY = 'vroom:garage';
let unsavedGarage = null;

export function readGarage() {
  if (unsavedGarage) return [...unsavedGarage];
  try {
    const ids = JSON.parse(localStorage.getItem(GARAGE_KEY));
    if (!Array.isArray(ids)) return [];
    const fitted = new Set();
    for (const id of ids) {
      if (typeof id !== 'string' || !Object.hasOwn(ADDON_BY_ID, id)) continue;
      // Match the picker: if two parts conflict, the last one fitted wins.
      for (const other of Object.keys(ADDON_BY_ID[id].conflicts || {})) fitted.delete(other);
      fitted.add(id);
    }
    return [...fitted];
  } catch {
    return [];
  }
}

export function saveGarage(fitted) {
  const ids = [...fitted];
  try {
    localStorage.setItem(GARAGE_KEY, JSON.stringify(ids));
    unsavedGarage = null;
  } catch {
    // Keep the build when navigating within this tab even if storage is blocked.
    unsavedGarage = ids;
  }
}
