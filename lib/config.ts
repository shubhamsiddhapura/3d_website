/** Everything to edit before launch. */
export const farm = {
  name: "Dwarkesh Dairy",
  nameHindi: "द्वारकेश",
  whatsapp: "",                  // e.g. "919876543210". Empty: the button copies the order instead
  milks: [                       // rupees per litre (sample prices)
    { id: "gir", name: "Gir cow", price: 90 },
    { id: "holstein", name: "Holstein cow", price: 64 },
  ],
  sizes: [
    { id: "half", name: "Half litre", litres: 0.5 },
    { id: "one", name: "One litre", litres: 1 },
  ],
  morning: [                     // minutes after midnight (sample times)
    { at: 270, title: "Milking", text: "Lights on, fresh water, udders washed. The cows walk in on their own." },
    { at: 315, title: "Strain and chill", text: "Every can is strained and cooled right away, so the milk stays fresh." },
    { at: 360, title: "Bottling", text: "Milk goes into washed glass bottles and gets the day’s date." },
    { at: 390, title: "On the road", text: "Crates are packed lane by lane, so your bottle is not in the van for long." },
    { at: 435, title: "At your door", text: "In time for the first chai. Leave the empties out and we swap them." },
  ],
};

const base = process.env.NEXT_PUBLIC_BASE ?? "";
export const asset = (path: string) => `${base}/${path}`.replace(/^\.\//, "");
