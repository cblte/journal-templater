// Cover-Farben nach Monat: [Monat, Name, Hauptfarbe, hell, Akzent, Text auf Hauptfarbe, Text auf hell/Akzent]
import { t } from './i18n.js';

const RAW = [
  ['Januar', 'Frostschiefer', '#3E5669', '#DCE4EA', '#9BB5C7', '#F7F5F0', '#243440'],
  ['Februar', 'Winterpflaume', '#5B4B5E', '#E7DFE8', '#B89DBB', '#F8F4F2', '#3A2D3D'],
  ['März', 'Moosgrün', '#4F6D5A', '#DFE8E1', '#9BB8A4', '#F6F5F0', '#2B4033'],
  ['April', 'Regensalbei', '#6A8A82', '#E1ECE9', '#B3CCC5', '#F8F8F5', '#2F4640'],
  ['Mai', 'Wiesenoliv', '#74824C', '#EAECE0', '#B5C08E', '#FAF9F3', '#3E4726'],
  ['Juni', 'Honigocker', '#C89B4B', '#F5ECD7', '#E6C782', '#241D12', '#574119'],
  ['Juli', 'Terrakotta', '#C46849', '#F4E2DB', '#E39C82', '#FBF7F4', '#5C2A1A'],
  ['August', 'Ziegelkoralle', '#B85A56', '#F3E0DF', '#DC9490', '#FBF7F5', '#582321'],
  ['September', 'Bernsteinrost', '#A45B37', '#EFE1D8', '#CF9270', '#FAF6F1', '#4E2815'],
  ['Oktober', 'Weinlaub', '#7E3B3E', '#ECDEDF', '#B87D80', '#F9F5F2', '#451C1E'],
  ['November', 'Umbra / Kraft', '#6E5A4B', '#EAE4DE', '#B39F8E', '#F8F5F0', '#3B2F26'],
  ['Dezember', 'Tannengrün', '#2F5D50', '#DCE7E3', '#7FA69A', '#F6F5F0', '#1B3830'],
];
export const MONTHS = RAW.map(([m, name, ...c]) => [t(m), t(name), ...c]);
