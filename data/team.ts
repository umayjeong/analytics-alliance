export interface TeamMember {
  name: string;
  title: string;
  bio: string;
  avatarSeed: string;
  avatarParams?: string;
  linkedin?: string;
}

export const team: TeamMember[] = [
  {
    name: "Naomi",
    title: "Equity Research & Portfolio Management",
    bio: "A finance professional completing a Bachelor of Science in Business Finance at Western Kentucky University, with practical experience spanning equity research, portfolio management, and financial advising. Brings a strong foundation in quantitative analysis and financial modeling, with demonstrated ability to evaluate securities, conduct industry research, and communicate findings in a professional context. At the firm, contributes with an emphasis on data-driven valuation and disciplined investment processes — committed to making rigorous analysis accessible, whether presenting to a portfolio committee or advising a client on their financial future.",
    avatarSeed: "Naomi",
    avatarParams: "top=longHairNotTooLong&hairColor=brownDark&skinColor=pale",
    linkedin: "https://www.linkedin.com/in/naomi-timoficiuc/",
  },
  {
    name: "Kalee",
    title: "Data Analytics",
    bio: "A Business Finance major with a concentration in Data Analytics, bringing a strong analytical mindset and a commitment to problem-solving in dynamic financial environments. Has developed a solid foundation in interpreting data to support informed decision-making, with an emphasis on accuracy and efficiency. Known for a collaborative approach, contributes effectively to team settings while maintaining a high level of dedication. Driven to apply data-driven insights to financial analysis and committed to continuous growth in both technical and professional skills.",
    avatarSeed: "Kalee",
    avatarParams: "top=longHairMiaWallace&hairColor=brown&skinColor=light",
    linkedin: "https://www.linkedin.com/in/kaleekerby/",
  },
  {
    name: "Oo Meh",
    title: "Financial Analysis",
    bio: "A Business Finance major with a strong interest in financial analysis and strategic decision-making, bringing a detail-oriented and analytical approach to evaluating financial data. Through academic experience, has developed a solid foundation in financial modeling, investment analysis, and understanding market trends. Committed to applying data-driven insights to support effective financial decisions and continuously improving technical and professional skills. Known for reliability and a strong work ethic, contributes positively in both independent and team environments while striving for accuracy and efficiency.",
    avatarSeed: "OoMeh",
    avatarParams: "top=longHairNotTooLong&hairColor=black&skinColor=light",
    linkedin: "https://www.linkedin.com/in/umayjeong/",
  },
];
