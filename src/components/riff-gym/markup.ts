// Riff Gym's page structure. The engine finds its parts by id, so keep the ids when restyling.
export const markup = `
<div class="hd">
  <div class="w">
    <div class="row top">
      <div>
        <h1>riff gym</h1>
        <p class="lead">a free practice gym for guitar and bass, from first note to first solo.</p>
      </div>
      <p id="stat"></p>
    </div>
    <div class="row nav">
      <div class="row tabs" role="group" aria-label="What to practice">
        <button type="button" class="md" data-m="path">Start here</button>
        <button type="button" class="md" data-m="song">Songs</button>
        <button type="button" class="md" data-m="lick">Licks</button>
        <button type="button" class="md" data-m="prog">Drills</button>
        <button type="button" class="md" data-m="scale">Scales</button>
        <button type="button" class="md" data-m="chord">Chords</button>
        <button type="button" class="md" data-m="mine">My tabs</button>
        <button type="button" id="tno" aria-pressed="false">Tuner</button>
      </div>
      <details id="setd">
        <summary id="sets" aria-label="Your instrument"></summary>
        <div class="set">
          <label id="lin">
            Instrument
            <select id="oi">
              <option value="guitar">Guitar</option>
              <option value="bass">Bass</option>
            </select>
          </label>
          <label id="ltu">
            Tuning
            <select id="ot"></select>
          </label>
          <button type="button" class="tg" data-o="left">Left-handed</button>
        </div>
      </details>
    </div>
  </div>
</div>

<div class="tr">
  <div class="w">
    <div id="ptop" hidden>
      <div class="pb"><i id="pbar"></i></div>
    </div>
    <div class="row eye">
      <p id="dl"></p>
      <p id="pcnt" hidden></p>
    </div>
    <h2 id="dn"></h2>
    <p id="dd"></p>
    <p id="dt" hidden></p>
    <div id="pchord" hidden>
      <div class="row pk">
        <label>
          Chord set
          <select id="hs"></select>
        </label>
        <label>
          <span id="hpl">Strum</span>
          <select id="hp"></select>
        </label>
        <label>
          Change every
          <select id="hc">
            <option value="2">2 beats</option>
            <option value="4">bar</option>
            <option value="8">2 bars</option>
          </select>
        </label>
      </div>
      <div id="cbx"></div>
    </div>
    <div id="pscale" hidden>
      <div class="row pk">
        <label>
          Key
          <select id="ck"></select>
        </label>
        <label>
          Scale
          <select id="cs"></select>
        </label>
        <label>
          Pattern
          <select id="cp"></select>
        </label>
        <label>
          Speed
          <select id="cn"></select>
        </label>
        <button type="button" id="rk">Random key</button>
      </div>
      <p class="lab">Where on the neck</p>
      <div class="row" id="pos" role="group" aria-label="Where on the neck"></div>
    </div>
    <div id="tnr" role="group" aria-label="Tuner" hidden>
      <div class="tn">
        <b id="tnn">–</b>
        <div id="tnm">
          <div class="needle" aria-hidden="true"><i id="tni"></i></div>
          <p id="tnt" role="status"></p>
        </div>
      </div>
      <div class="row">
        <button type="button" id="tnl">Listen</button>
        <label id="tnd" hidden>
          Listening to
          <select id="tns"></select>
        </label>
      </div>
      <p class="small">
        Works with a microphone, or with your instrument plugged into an audio interface. The sound stays on your
        device and isn’t recorded.
      </p>
      <p class="lab">Tap a string to hear it</p>
      <div id="ptune" class="row" role="group" aria-label="Strings"></div>
    </div>
    <div id="part" class="seg" role="group" aria-label="Your part">
      <button type="button" data-p="r">Rhythm guitar</button>
      <button type="button" data-p="l">Lead guitar</button>
    </div>
    <div id="trn">
      <div class="row ct">
        <button type="button" id="go">Start</button>
        <button type="button" class="tg" id="loop" data-o="loop">Loop off</button>
        <div class="bp">
          <button type="button" data-b="-5" aria-label="5 slower">−</button>
          <input
            id="bpm"
            type="text"
            inputmode="numeric"
            maxlength="3"
            autocomplete="off"
            aria-label="Tempo in beats per minute"
            value="60"
          />
          <button type="button" data-b="5" aria-label="5 faster">+</button>
        </div>
        <div id="spd" class="seg" role="group" aria-label="Speed">
          <button type="button" data-p="50">50%</button>
          <button type="button" data-p="75">75%</button>
          <button type="button" data-p="90">90%</button>
          <button type="button" data-p="100">100%</button>
          <span id="spb"></span>
        </div>
        <div id="sp">
          <span id="spg">
            <label for="goal">Goal</label>
            <input id="goal" type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Your goal in beats per minute" />
            BPM
            <button type="button" id="goalr" hidden></button>
          </span>
        </div>
      </div>
      <div class="row hear" role="group" aria-label="What you hear">
        <span class="lab">Hear</span>
        <button type="button" class="tg" data-o="gtr">The notes</button>
        <button type="button" class="tg" data-o="oth">Other guitar</button>
        <button type="button" class="tg" data-o="bk">Backing band</button>
        <button type="button" class="tg" data-o="click">Click</button>
        <button type="button" class="tg" data-o="turn">Take turns</button>
      </div>
      <div id="rate" hidden>
        <b id="rq"></b>
        <div class="row">
          <button type="button" data-r="2">Clean, go faster</button>
          <button type="button" data-r="1">Nearly, same speed</button>
          <button type="button" data-r="0">Messy, slow down</button>
        </div>
      </div>
      <div class="row" id="nextrow" style="margin-top: 14px" hidden>
        <button type="button" id="nx" class="big"></button>
      </div>
      <div id="now"></div>
      <canvas id="roll" aria-label="Scrolling tab"></canvas>
      <div id="map">
        <div class="row">
          <span id="seekt"></span>
          <span id="seekm"></span>
        </div>
        <input type="range" id="seek" min="0" max="1" step="1" value="0" aria-label="Place in the song" />
        <div class="row" id="secs" role="group" aria-label="Play one part of the song, over and over"></div>
      </div>
      <svg id="fb" role="img"></svg>
      <div class="fg">
        <span>
          <i style="background: var(--f1)">1</i>
          Index
        </span>
        <span>
          <i style="background: var(--f2)">2</i>
          Middle
        </span>
        <span>
          <i style="background: var(--f3); color: #14110c">3</i>
          Ring
        </span>
        <span>
          <i style="background: var(--f4)">4</i>
          Pinky
        </span>
        <span>
          <i style="background: #fff; color: #14110c">0</i>
          Open
        </span>
        <span id="legp" hidden>Under the tab: i is index, m is middle</span>
      </div>
      <details id="opts">
        <summary>Options</summary>
        <div class="og" id="gprac">
          <h4>Practice</h4>
      <div class="row pk" id="prow">
        <label>
          When looping, play
          <select id="rp">
            <option value="0">Until I stop</option>
            <option value="2">2 times</option>
            <option value="4">4 times</option>
            <option value="8">8 times</option>
          </select>
        </label>
        <span class="row" id="secr">
          <label>
            From bar
            <select id="s1"></select>
          </label>
          <label>
            to bar
            <select id="s2"></select>
          </label>
        </span>
      </div>
          <div class="row">
            <button type="button" class="tg" data-o="climb">Speed up as I play</button>
            <span id="spn"></span>
          </div>
        </div>
        <div class="og">
          <h4>Sound</h4>
      <div class="row" id="vrow" role="group" aria-labelledby="vl">
        <span id="vl">Guitar sound</span>
        <button type="button" class="vc" data-v="clean">Clean</button>
        <button type="button" class="vc" data-v="acoustic">Acoustic</button>
        <button type="button" class="vc" data-v="dist">Distorted</button>
      </div>
      <div class="row pk" id="pback" hidden>
        <label id="sty">
          Style
          <select id="bs"></select>
        </label>
        <label id="bpl">
          Chords
          <select id="bp"></select>
        </label>
        <label id="ovl">
          Other guitar
          <input type="range" id="ov" min="0" max="100" />
        </label>
        <label>
          Band volume
          <input type="range" id="bv" min="0" max="100" />
        </label>
      </div>
          <div class="row" id="gclick">
            <button type="button" class="tg" data-o="drum">Drums</button>
            <button type="button" class="tg" data-o="gap">Drop every other bar of click</button>
          </div>
        </div>
        <div class="og" id="gshow">
          <h4>On screen</h4>
          <div class="row">
            <button type="button" class="tg" data-o="fing">Finger numbers on the tab</button>
            <button type="button" class="tg" data-o="names">Note names on the neck</button>
          </div>
        </div>
      </details>
      <details id="wtab">
        <summary>The tab, written out</summary>
        <div id="wt2"></div>
      </details>
    </div>
    <ul class="tp" id="tips"></ul>
    <div id="pfoot" hidden>
      <p id="pst"></p>
      <div class="row">
        <button type="button" id="pgo" hidden></button>
        <button type="button" id="pok"></button>
        <button type="button" id="pbk">Back</button>
      </div>
    </div>
    <div id="nxt" hidden>
      <h3>what could come next?</h3>
      <p id="nk"></p>
      <div id="ns"></div>
    </div>
    <div id="rel" hidden>
      <div class="row">
        <h3 id="relt"></h3>
        <button type="button" id="relx">Close</button>
      </div>
      <p id="reln"></p>
      <div id="relp" hidden>
        <div id="relb"></div>
        <div>
          <b id="reli"></b>
          <p id="rels"></p>
          <button type="button" id="rela">Add to my chords</button>
        </div>
      </div>
      <div id="relg"></div>
    </div>
  </div>
</div>

<div class="wk" id="pwk">
  <div class="w">
    <div class="row">
      <div>
        <h2>today’s 10-minute workout</h2>
        <p id="wt">Four drills, two and a half minutes each, picked from where you are now.</p>
      </div>
      <button type="button" id="wgo">Start workout</button>
    </div>
    <div class="steps" id="steps"></div>
  </div>
</div>

<div class="w rg-main">
  <div id="pmine" class="my" hidden>
    <h2>your own tabs</h2>
    <p>
      Paste a tab, type one, or tap notes on the neck. It plays, scrolls and gets suggested fingers as you go.
    </p>
    <div class="ds" id="ml"></div>
    <div class="ed">
      <label>
        Name
        <input id="mn" maxlength="60" autocomplete="off" placeholder="Untitled" />
      </label>
      <label for="mt">Tab</label>
      <textarea
        id="mt"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        wrap="off"
        rows="7"
      ></textarea>
      <p id="mm" role="status"></p>
      <div class="nk">
        <svg id="ed" viewBox="0 0 940 176" role="img" aria-label="Tap a string and fret to add a note"></svg>
      </div>
      <div class="row">
        <button type="button" id="tbend">Bend it</button>
        <button type="button" id="tshake">Shake it</button>
        <button type="button" id="tslide" aria-pressed="false">Slide to the next</button>
        <button type="button" id="thammer" aria-pressed="false">Hammer to the next</button>
      </div>
      <div class="row">
        <button type="button" id="mu">Undo last note</button>
        <button type="button" id="mr">Add a rest</button>
        <button type="button" id="mx">Clear</button>
      </div>
      <div class="row">
        <label>
          Notes are
          <select id="mb">
            <option value="1">quarter notes</option>
            <option value="2">eighth notes</option>
            <option value="3">triplets</option>
            <option value="4">sixteenths</option>
          </select>
        </label>
        <label>
          Timing
          <select id="ms">
            <option value="0">Every note the same length</option>
            <option value="1">Follow the spacing in the tab</option>
          </select>
        </label>
      </div>
      <div class="row">
        <button type="button" id="mv" class="pri">Save</button>
        <button type="button" id="mw">Start a new one</button>
        <button type="button" id="md">Delete</button>
      </div>
      <p class="hint">
        Typing it? 7b9 is a bend, 7b9r7 bends and comes back, 7~ is vibrato, h and p are hammer-ons and pull-offs,
        / is a slide and r is a rest. A line that starts with PM above the strings marks palm mutes. Play-along
        timing needs four beats to a bar.
      </p>
    </div>
  </div>
  <div id="ppath" hidden>
    <h2>the path</h2>
    <p>
      From never having held one to taking a solo, one step at a time. A little every day beats a lot on Sunday.
    </p>
    <div id="plist"></div>
  </div>
  <div id="psong" hidden>
    <h2>songs</h2>
    <p>Whole songs with a band. Drag the tab to move around, or tap a part of the song to loop it.</p>
    <div class="ds" id="sgs"></div>
  </div>
  <div id="plick" hidden>
    <h2>licks</h2>
    <p>Short phrases that already sound like music. Steal the parts you like and change the rest.</p>
    <div id="lks"></div>
  </div>
  <div id="pprog">
    <h2>the program</h2>
    <p>
      Work from the top. A drill is done once you rate it clean at its goal speed, but nothing is locked, so
      jump ahead whenever you like.
    </p>
    <div id="prog"></div>
  </div>
  <div class="pr" id="pprogress">
    <h2 id="bh">Your bar</h2>
    <p>Every drill you finish loads a plate.</p>
    <svg
      id="bar"
      viewBox="0 0 900 190"
      role="img"
      aria-label="Barbell with one plate for each finished drill"
    ></svg>
    <h2 style="margin-top: 26px" id="mh">Last 14 days</h2>
    <div class="wkb" id="wkb"></div>
    <div class="wkl" id="wkl"></div>
  </div>
  <div class="pr foot">
    <p id="sv" role="status"></p>
    <div class="row keep">
      <button type="button" id="sx">Save progress to a file</button>
      <button type="button" id="si">Load progress from a file</button>
      <input type="file" id="sf" accept=".json,application/json" aria-label="Progress file" hidden />
    </div>
    <p class="note">
      <b>Look after your hands.</b>
      Tired is fine, pain isn’t. If your wrist, forearm or fingers hurt, stop for the day.
    </p>
    <p class="note">
      <b>Your privacy.</b>
      There is no account. Your progress and tabs are kept in this browser and are never sent to shapetaker. The
      tuner only listens while it says so, and nothing it hears is recorded or sent. To
      erase them, clear this site’s data in your browser settings. Safari can also clear them by itself if you
      stay away for more than a week, so save them to a file now and then.
    </p>
    <p class="note small">
      Guitar, bass and electric piano recordings: FluidR3 GM soundfont by Frank Wen, from
      <a href="https://github.com/gleitz/midi-js-soundfonts">midi-js-soundfonts</a>,
      <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Trimmed and retuned for this app.
    </p>
  </div>
</div>
`;
