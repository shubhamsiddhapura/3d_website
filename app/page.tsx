import { Gaushala } from "@/components/Gaushala";
import { GirExplorer } from "@/components/GirExplorer";
import { Jharokha, LotusBorder, MilkWave } from "@/components/Motifs";
import { Morning } from "@/components/Morning";
import { Nav } from "@/components/Nav";
import { OrderBuilder } from "@/components/OrderBuilder";
import { Photo } from "@/components/Photo";
import { StoryStage, type Clip, type Scene } from "@/components/StoryStage";
import { farm } from "@/lib/config";

// focus: the subject's horizontal position, in %, for wide clips on tall screens
const story: Scene[] = [
  { photo: "farm", tone: "ink", label: "Farm", focus: 53, alt: "Aerial view of the farm at sunrise, with a white barn and a herd of brown Gir cows", caption: <>
    <h1>The day starts with milk</h1><p lang="hi">ताज़ा दूध, सीधे हमारी गौशाला से</p><p>Bottled at dawn and at your door before breakfast.</p>
    <p className="acts"><a className="btn" href="#order">Order milk</a><span className="hint"><i />Scroll to walk in</span></p></> },
  { photo: "cow", tone: "ink", label: "Herd", focus: 90, alt: "", caption: <><h2>She comes to say hello</h2><p>Our Gir cows spend the day outside, on grass, with the gaushala door open behind them.</p></> },
  { photo: "can", tone: "pale", label: "Gaushala", focus: 64, alt: "", caption: <><h2>Straight into steel</h2><p>Milk goes from the cow to a clean, covered can, a few steps from the pasture.</p></> },
  { photo: "milk", tone: "pale", label: "Bottle", place: "end", focus: 29, alt: "", caption: <><h2>Then to glass</h2><p>For your chai, dahi and kheer. Rinse the empties and we take them back.</p></> },
];
const storyClips: Clip[] = [{ file: "herd" }, { file: "barn" }, { file: "bottle", cut: true }];

const questions = [
  ["What is the difference between the two milks?", "They come from two breeds. Holstein milk is usually lighter, and Gir milk is usually richer in fat and tastes creamier. Try a week of each."],
  ["Should I boil it?", "If the milk is sold raw, yes. Boil it before drinking, especially for children, older people and anyone who is pregnant."],
  ["Can I skip a day?", "Yes. Leave that morning’s bottle empty when you build your week, or message us the evening before."],
  ["What happens to the bottles?", "Rinse them and leave them out. We collect, wash and refill them."],
];

export default function Page() {
  return (
    <>
      <a className="skip" href="#order">Skip to ordering</a>
      <Nav />
      <main>
        <StoryStage id="top" label="From the farm to your bottle" scenes={story} clips={storyClips} />
        <Gaushala />
        <GirExplorer />
        <Morning />
        <OrderBuilder />
        <section className="visit" id="visit" data-tone="paper">
          <MilkWave />
          <div className="come">
            <div className="window"><Photo name="farm" alt="The farm at sunrise" sizes="(max-width: 900px) 150vw, 80vw" /><Jharokha /></div>
            <div><h2>Come and see us</h2><p>Families and schools are welcome. Come early, when the mist is still on the pond.</p></div>
          </div>
          <div className="ask">
            <h2>Before you order</h2>
            {questions.map(([q, a], i) => <details key={q} name="faq" open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>
      </main>
      <footer data-tone="deep">
        <LotusBorder />
        <div className="foot">
          <p className="big" lang="hi">{farm.nameHindi}</p>
          <nav aria-label="Footer"><a href="#gir">Our cows</a><a href="#gaushala">Gaushala</a><a href="#morning">Our morning</a><a href="#order">Order milk</a></nav>
          <div><p lang="hi">जय द्वारकाधीश</p><p className="note">Address and phone number go here. Times and prices are samples.</p></div>
        </div>
      </footer>
      <div id="curtain" aria-hidden="true" />
    </>
  );
}
