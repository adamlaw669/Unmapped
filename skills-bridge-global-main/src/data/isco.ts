/**
 * ISCO-08 Major Groups (1-9) — the backbone of the portable skills profile.
 * Source: ILO https://www.ilo.org/public/english/bureau/stat/isco/isco08/
 */

export interface IscoMajorGroup {
  code: number;
  title: string;
  skillLevel: 1 | 2 | 3 | 4;
  description: string;
}

export const ISCO_MAJOR_GROUPS: IscoMajorGroup[] = [
  {
    code: 1,
    title: "Managers",
    skillLevel: 4,
    description:
      "Plan, direct, coordinate and evaluate the overall activities of enterprises, governments and other organisations.",
  },
  {
    code: 2,
    title: "Professionals",
    skillLevel: 4,
    description:
      "Increase the existing stock of knowledge; apply scientific or artistic concepts and theories; teach about the foregoing in a systematic manner.",
  },
  {
    code: 3,
    title: "Technicians and Associate Professionals",
    skillLevel: 3,
    description:
      "Perform technical and related tasks connected with research and the application of concepts and operational methods.",
  },
  {
    code: 4,
    title: "Clerical Support Workers",
    skillLevel: 2,
    description:
      "Record, organize, store, compute and retrieve information, and perform a number of clerical duties.",
  },
  {
    code: 5,
    title: "Services and Sales Workers",
    skillLevel: 2,
    description:
      "Provide personal and protective services related to travel, housekeeping, catering, personal care, or protection against fire and unlawful acts; pose for visual artists; demonstrate and sell goods.",
  },
  {
    code: 6,
    title: "Skilled Agricultural, Forestry and Fishery Workers",
    skillLevel: 2,
    description:
      "Grow and harvest field or tree and shrub crops; gather wild fruits and plants; breed, tend or hunt animals; produce a variety of animal husbandry products; cultivate, conserve and exploit forests; breed or catch fish.",
  },
  {
    code: 7,
    title: "Craft and Related Trades Workers",
    skillLevel: 2,
    description:
      "Apply specific technical and practical knowledge and skills to construct and maintain buildings; form metal, erect metal structures; set machine tools; make or fit machinery, instruments, tools and equipment; carry out printing work; produce or process foodstuffs, textiles and articles of wood, metal and other materials, including handicrafts.",
  },
  {
    code: 8,
    title: "Plant and Machine Operators, and Assemblers",
    skillLevel: 2,
    description:
      "Operate and monitor industrial and agricultural machinery and equipment on the spot or by remote control; drive and operate trains, motor vehicles and mobile machinery; assemble products from component parts.",
  },
  {
    code: 9,
    title: "Elementary Occupations",
    skillLevel: 1,
    description:
      "Perform simple and routine tasks which may require the use of hand-held tools and considerable physical effort.",
  },
];

export function getIscoGroup(code: number): IscoMajorGroup | undefined {
  return ISCO_MAJOR_GROUPS.find((g) => g.code === code);
}
