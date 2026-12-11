import {
  ScrollText,
  VolumeX,
  HeartHandshake,
  Ban,
  MessageCircleQuestion,
  SeparatorVertical,
  ListChecks,
  UtensilsCrossed,
  CameraOff,
  PersonStanding,
  Gem,
  PhoneOff,
  Music,
} from "lucide-react";
import { ReadMore } from "@/components/ui/ReadMore";

export const metadata = {
  title: "Code of Conduct — Mahamudra",
};

const PRINCIPLES = [
  {
    icon: ScrollText,
    title: "The Precepts",
    body: (
      <>
        All who attend a Mahamudra course must conscientiously
        undertake the following five precepts for the duration
        of the course:
        <br />
        1. To abstain from killing any being
        <br />
        2. To abstain from stealing
        <br />
        3. To abstain from all sexual activity
        <br />
        4. To abstain from telling lies
        <br />
        5. To abstain from all intoxicants
      </>
    ),
  },
  {
    icon: VolumeX,
    title: "Noble Silence",
    body: "All students must observe Noble Silence from the beginning of the course until the morning of the last full day. Noble Silence refers to complete silence of the body, speech, and mind. Any form of communication with fellow student, whether by gestures, sign language or written notes is prohibited.Students may, however, speak with the teacher whenever necessary and they may approach the management with any problems related to food, accommodation, health, etc. But even these contacts should be kept to a minimum. Students should cultivate the feeling that they are working in isolation.",
  },
  {
    icon: HeartHandshake,
    title: "Acceptance of the Teacher and the Technique",
    body: "Students must declare themselves willing to comply fully and for the duration of the course with the teacher’s guidance and instructions; that is, to observe the discipline and to meditate exactly as the teacher asks, without ignoring any part of the instructions, nor adding anything to them. This acceptance should be one of discrimination and understanding, not blind submission. Only with an attitude of trust can a student work diligently and thoroughly. Such confidence in the teacher and the technique is essential for success in meditation.",
  },
  {
    icon: Ban,
    title: "Other Techniques, Rites, and Forms of Worship",
    body: "During the course it is absolutely essential that all forms of prayer, worship, or religious ceremony — fasting, burning incense, counting beads, reciting mantras, singing and dancing, etc. — be discontinued. All other meditation techniques and healing or spiritual practices should also be suspended. This is not to condemn any other technique or practice, but to give a fair trial to the technique of Mahamudra in its purity.Students are strongly advised that deliberately mixing other techniques of meditation with Mahamudra will impede and even reverse their progress. Despite repeated warnings by the teacher, there have been cases in the past where students have intentionally mixed this technique with a ritual or another practice, and have done themselves a great disservice. Any doubts or confusion which may arise should always be clarified by meeting with the teacher.",
  },
  {
    icon: MessageCircleQuestion,
    title: "Interviews With the Teacher",
    body: "Questions may also be asked in between 9:00 pm and 9:30 pm in the meditation hall. The interview and question times are for clarifying the technique and for questions arising from the evening discourses.",
  },
  {
    icon: SeparatorVertical,
    title: "Separation of Men and Women",
    body: "Complete segregation of men and women is to be maintained during the 10-day program. Couples, married or otherwise, should not contact each other in any way during the course. The same applies to friends, members of the same family, etc.",
  },
  {
    icon: ListChecks,
    title: "General Guidelines",
    body:(
      <>
        To clarify the spirit behind the discipline and rules, they may be summarized as
        follows:<br/>
        1. Take great care that your actions do not disturb anyone.<br/>
        2. Take no notice of distractions caused by others.<br/>
        3. It may be that a student cannot understand the practical reasons for one or several of the above rules. So, rather than allowing negativity and doubt to develop, seek immediate clarification from the teacher.<br/>
        4. It is only by taking a disciplined approach and by making maximum effort that a student can fully grasp the practice and benefit from it. The emphasis during the course is on work.<br/>
        5. A golden rule is to meditate as if one were alone, with one’s mind turned inward, ignoring any inconveniences and distractions that one may encounter.<br/>
        6. Finally, students should note that their progress in Mahamudra depends solely on their own good qualities and personal development and on five factors: earnest efforts, confidence, sincerity, health and wisdom.<br/>
        7. May the above information help you to obtain maximum benefit from your meditation course. We are happy to have the opportunity to serve, and wish you peace and harmony from your experience of Mahamudra.
      </>
    ) 
  },
  {
    icon: UtensilsCrossed,
    title: "Food & Accommodation Regulations during the stay",
    body: (
      <>
        <strong>Food:</strong><br/>
        The course management endeavors to prepare a balanced, wholesome menu suitable for meditation. However, it is not possible to satisfy the special food preferences and requirements of all the meditators. Therefore, students are kindly requested to make do with the simple vegetarian meals provided. If any students have been prescribed a special diet because of ill-health, they should inform the management at the time of application. Fasting is not permitted.<br/>
        <strong>Clothing:</strong><br/>
        Dress should be simple, modest, and comfortable. Tight, transparent, revealing, or otherwise striking clothing (such as shorts, short skirts, tights and leggings, sleeveless or skimpy tops) should not be worn. Sunbathing and partial nudity are not permitted. This is important in order to minimize distraction to others.<br/>
        <strong>Laundry and bathing:</strong><br/>
        No washing machines or dryers are available, so students should bring sufficient clothing. Small items can be hand-washed. Bathing and laundry may be done only in the break periods and not during meditation hours.
      </>
    )
  },
  {
    icon: CameraOff,
    title: "Recording Devices and Cameras",
    body: "These may not be used except with the express permission of the teacher."
  },
  {
    icon: PersonStanding,
    title: "Yoga and Physical Exercise",
    body: "Although physical yoga and other exercises are compatible with Mahamudra, they should be suspended during the course because proper secluded facilities are not available at the course site. Jogging is also not permitted. Students may exercise during rest periods by walking in the designated areas."
  },
  {
    icon: Gem,
    title: "Religious Objects, Rosaries, Crystals, Talismans",
    body: "No such items should be brought to the course site. If brought inadvertently they should be deposited with the management for the duration of the course."
  },
{
    icon: PhoneOff,
    title: "Outside Contacts",
    body: "Students must remain within the course boundaries throughout the course. They may leave only with the specific consent of the teacher. No outside communications is allowed before the course ends. This includes letters, phone calls and visitors. Cell phones, pagers, and other electronic devices must be deposited with the management until the course ends. In case of an emergency, a friend or relative may contact the management."
},
{
    icon: Music,
    title: "Music, Reading and Writing",
    body: "The playing of musical instruments, radios, etc. is not permitted. No reading or writing materials should be brought to the course. Students should not distract themselves by taking notes. The restriction on reading and writing is to emphasize the strictly practical nature of this meditation."
},
];

export default function CodeOfConductPage() {
  return (
    <main className="mx-auto max-w-content px-6 py-16 lg:px-10 lg:py-20">
      <h1 className="max-w-2xl font-display text-4xl font-medium text-ink sm:text-5xl">
        Code of conduct
      </h1>
      <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-ink-soft">
        The Mahamudra program is **NOT** available online. You need to be physically present at the location for 10 days. The program runs from 15th to 25th of the active month. Once you join in, you must follow several codes of conduct during your stay as mentioned below.
      </p>

      <div className="mt-12 grid items-start gap-8 sm:grid-cols-2">
        {PRINCIPLES.map((item) => (
          <div key={item.title} className="rounded-xl2 border border-line bg-white p-3">
            <ReadMore
              title={
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pine/10">
                    <item.icon className="h-5 w-5 text-pine" />
                  </span>
                  <h3 className="font-display text-lg text-ink">{item.title}</h3>
                </div>
              }
            >
              <p className="mt-2 pl-[3.75rem] font-body text-sm leading-relaxed text-ink-soft">{item.body}</p>
            </ReadMore>
          </div>
        ))}
      </div>

      <p className="mt-10 max-w-2xl font-body text-sm leading-relaxed text-ink-soft">
        Teachers reserve the right to ask a student to leave a program, without
        refund, if these principles are broken in a way that affects other
        students&apos; practice.
      </p>
    </main>
  );
}
