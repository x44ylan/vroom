import { lessons } from './lessons.js';

// English lesson terms are the keys, so the glossary and lesson panels stay in sync.
const chinese = {
  Chassis: ['底盘', '支撑车身并让汽车行驶的结构和部件，包括悬架和车轮。'],
  Powertrain: ['动力总成', '产生动力并把扭矩传给车轮的一整套部件，包括发动机和传动系统。'],
  Engine: ['发动机', '将燃料燃烧释放的能量转化为机械能的装置。'],
  Gearbox: ['变速箱', '通过切换挡位来改变转速和输出扭矩，也称变速器。'],
  Driveshaft: ['传动轴', '在这辆后驱车上，传动轴把变速箱输出的扭矩传到后桥差速器。'],
  Piston: ['活塞', '在气缸内上下往复运动的部件。'],
  'Connecting rod': ['连杆', '连接活塞和曲轴，在两者之间传递力的部件。'],
  'Brake pad': ['刹车片', '制动时压向刹车盘、利用摩擦使车轮减速的可更换部件。'],
  'Brake disc': ['刹车盘', '随车轮一起旋转、在制动时吸收热量的金属圆盘。'],
  Radiator: ['散热器', '把冷却液中的热量传递给周围空气的热交换器。'],
  Tyre: ['轮胎', '车轮外部与路面接触的橡胶部件，负责传递驱动力、制动力和转向力。'],
  Wheel: ['车轮', '安装在轮毂上的旋转组件，由轮辋、轮胎等组成。'],
  'Axle shaft': ['半轴', '将差速器输出的扭矩传递给驱动轮的轴。'],
  Exhaust: ['排气系统', '将发动机产生的废气排出车外，并降低噪声和污染物排放的系统。'],
  Turbine: ['涡轮', '在涡轮增压器中，由发动机废气驱动并带动压气机转动的部件。'],
  Compressor: ['压气机', '在涡轮增压器中，利用涡轮提供的动力压缩新鲜空气的部件。'],
  Cylinder: ['气缸', '发动机中活塞往复运动的圆筒形空间。'],
  Crankshaft: ['曲轴', '通过连杆与活塞相连，把活塞的往复运动转化为旋转运动，并向变速箱输出动力。'],
  RPM: ['每分钟转数', '表示转轴每分钟转多少圈，常用于表示发动机转速。'],
  Turbocharger: ['涡轮增压器', '利用废气推动涡轮，带动压气机向发动机送入更多空气。'],
  Boost: ['增压压力', '进气压力高出周围大气压力的部分。'],
  Intercooler: ['中冷器', '将涡轮增压器压缩后升温的空气冷却的热交换器。'],
  Wastegate: ['废气旁通阀', '让部分废气绕过涡轮，从而控制增压压力的阀门。'],
  Torque: ['扭矩', '使物体转动的力矩，单位是牛·米（N·m），也叫扭力。'],
  'Gear ratio': ['传动比', '输出轴每转一圈，输入轴转过的圈数。例如 3.57:1 表示输入轴转 3.57 圈，输出轴转一圈。'],
  Differential: ['差速器', '允许左右驱动轮以不同转速旋转的一组齿轮。'],
  'Limited-slip differential (LSD)': ['限滑差速器', '能限制两个驱动轮之间转速差的差速器。'],
  Caliper: ['制动卡钳', '把刹车片压向制动盘的部件，也叫刹车卡钳。'],
  ABS: ['防抱死制动系统', '在刹车时调节制动压力，帮助防止车轮抱死。'],
  Bar: ['巴', '表示制动液压力的单位。1 巴等于 100 千帕。'],
  'Steering rack': ['转向齿条', '左右滑动并通过转向拉杆带动前轮转向的齿条。'],
  'Ackermann geometry': ['阿克曼转向几何', '让弯道内侧前轮的转向角大于外侧前轮的转向机构设计。'],
  Suspension: ['悬架', '连接车轮与车身、吸收路面冲击并帮助轮胎贴地的系统，也叫悬挂。'],
  'Spring rate': ['弹簧刚度', '弹簧每压缩单位长度所需的力。数值越大，弹簧越硬。'],
  Damping: ['阻尼', '减振器提供的运动阻力，能减少车身反复弹跳。'],
  'Friction circle': ['摩擦圆', '表示轮胎可用抓地力的图。圆内箭头表示已经使用的抓地力大小和方向。'],
  'Grip (traction)': ['抓地力', '轮胎与路面之间使汽车能转弯、刹车和加速的摩擦力。'],
  'Coefficient of friction': ['摩擦系数', '描述两个接触面之间摩擦特性的数值。干燥柏油路面通常较高，冰面很低。'],
  Coolant: ['冷却液', '在发动机和散热器之间循环，带走热量的液体。'],
  Thermostat: ['节温器', '根据温度调节流向散热器的冷却液流量的阀门。'],
  'Oil viscosity': ['机油黏度', '机油流动时的阻力。机油标号反映它在不同温度下的流动特性。'],
  Drag: ['空气阻力', '空气对汽车前进产生的阻力，也叫风阻。'],
  'Drag coefficient (Cd)': ['风阻系数', '衡量车身形状对空气阻力影响的数值。其他条件相同时，数值越低，风阻越小。'],
  Downforce: ['下压力', '气流把汽车压向路面的力。下压力增加通常能提高抓地力，但也可能增大风阻。'],
  'Ground clearance': ['离地间隙', '汽车最低点与路面之间的距离。'],
  'ECU / ECM': ['电子控制单元 / 发动机控制模块', '控制车辆系统的电脑。ECM 是专门管理发动机的控制模块。'],
  Misfire: ['失火', '气缸内的燃油和空气混合物没有正常燃烧，也叫缺火。'],
  'OBD-II': ['第二代车载诊断系统', '让诊断仪读取发动机相关故障信息的车载系统。'],
  EV: ['电动汽车', '这里指由电池供电、电动机驱动的汽车。'],
  Efficiency: ['效率', '输入能量中转化为有用输出能量的比例。'],
  Inverter: ['逆变器', '把电池的直流电转换为驱动电动机所需的交流电的装置。'],
};

const basics = [
  ['Radiator', 'A heat exchanger that transfers heat from the coolant to the surrounding air.'],
  ['Tyre', 'The rubber part of a wheel that grips the road to accelerate, brake and turn.'],
  ['Wheel', 'The rotating assembly mounted on a hub, including the rim and tyre.'],
  ['Axle shaft', 'A shaft that carries torque from the differential to a driven wheel.'],
  ['Exhaust', 'The system that carries burnt gases away from the engine and reduces noise and emissions.'],
  ['Turbine', 'In a turbocharger, the wheel spun by exhaust gas to drive the compressor.'],
  ['Compressor', 'In a turbocharger, the part that uses power from the turbine to compress fresh air.'],
  ['Engine', 'Converts energy released by burning fuel into mechanical motion.'],
  ['Gearbox', 'Also called a transmission. Changes gears to trade rotational speed for torque.'],
  ['Driveshaft', 'On this rear-wheel-drive car, the shaft carries torque from the gearbox to the rear differential.'],
  ['Cylinder', 'The round space in the engine where a piston moves up and down.'],
  ['Turbocharger', 'Exhaust gas spins a turbine that drives a compressor, pushing more air into the engine.'],
  ['Suspension', 'Connects the wheels to the body, absorbs bumps and helps the tyres stay on the road.'],
];

const pronunciation = {
  'Connecting rod': 'liángǎn', 'Brake pad': 'shāchēpiàn', 'Brake disc': 'shāchēpán',
  Radiator: 'sànrèqì', Tyre: 'lúntāi', Wheel: 'chēlún', 'Axle shaft': 'bànzhóu',
  Exhaust: 'páiqì xìtǒng', Turbine: 'wōlún', Compressor: 'yāqìjī',
  Chassis: 'dǐpán', Powertrain: 'dònglì zǒngchéng', Engine: 'fādòngjī', Gearbox: 'biànsùxiāng',
  Driveshaft: 'chuándòngzhóu', Piston: 'huósāi', Cylinder: 'qìgāng', Crankshaft: 'qūzhóu',
  RPM: 'měi fēnzhōng zhuànshù', Turbocharger: 'wōlún zēngyāqì', Boost: 'zēngyā yālì',
  Intercooler: 'zhōnglěngqì', Wastegate: 'fèiqì pángtōngfá', Torque: 'niǔjǔ', 'Gear ratio': 'chuándòngbǐ',
  Differential: 'chāsùqì', 'Limited-slip differential (LSD)': 'xiànhuá chāsùqì', Caliper: 'zhìdòng kǎqián',
  ABS: 'fáng bàosǐ zhìdòng xìtǒng', Bar: 'bā', 'Steering rack': 'zhuǎnxiàng chǐtiáo',
  'Ackermann geometry': 'ākèmàn zhuǎnxiàng jǐhé', Suspension: 'xuánjià', 'Spring rate': 'tánhuáng gāngdù',
  Damping: 'zǔní', 'Friction circle': 'mócā yuán', 'Grip (traction)': 'zhuādìlì',
  'Coefficient of friction': 'mócā xìshù', Coolant: 'lěngquèyè', Thermostat: 'jiéwēnqì',
  'Oil viscosity': 'jīyóu niándù', Drag: 'kōngqì zǔlì', 'Drag coefficient (Cd)': 'fēngzǔ xìshù',
  Downforce: 'xiàyālì', 'Ground clearance': 'lídì jiànxì',
  'ECU / ECM': 'diànzǐ kòngzhì dānyuán / fādòngjī kòngzhì mókuài', Misfire: 'shīhuǒ',
  'OBD-II': 'dì èr dài chēzài zhěnduàn xìtǒng', EV: 'diàndòng qìchē', Efficiency: 'xiàolǜ', Inverter: 'nìbiànqì',
};

export function translateTerm([term, meaning]) {
  const [name, definition] = chinese[term];
  return { term, meaning, name, definition, pinyin: pronunciation[term] };
}

// Two lessons explain downforce and drag coefficient. Keep the first explanation here.
const entries = new Map(basics);
for (const { terms } of Object.values(lessons)) {
  for (const [term, meaning] of terms) if (!entries.has(term)) entries.set(term, meaning);
}
export const glossary = Array.from(entries, translateTerm).sort((a, b) => a.term.localeCompare(b.term, 'en'));
