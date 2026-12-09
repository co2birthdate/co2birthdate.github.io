const ext = { rel: 'noopener noreferrer' }

export const Copyright = () => (
  <p className="copyright">
    © {new Date().getFullYear()} co2birth.date, (no trackers, no logs),{' '}
    <a href="http://www.wtfpl.net" title="WTFPL - Do What the Fuck You Want to Public License" {...ext}>WTF Public License</a>
  </p>
)

export const FooterSection = () => (
  <div className="footer-grid">
    <section>
      <h2>About...</h2>
      <ul>
        <li><a href="https://github.com/co2birthdate/dataops/blob/main/README.md" {...ext}>the data</a></li>
        <li><a href="https://en.wikipedia.org/wiki/Carbon_dioxide_in_Earth%27s_atmosphere#Anthropogenic_CO2_emissions" {...ext}>our CO<sub>2</sub> emissions</a></li>
      </ul>
    </section>
    <section>
      <h2>Created by</h2>
      <ul>
        <li><a href="mailto:philshem@pm.me">Philip Shemella</a></li>
        <li><a href="https://bowdenweb.com/" target="_blank" {...ext}>J. Albert Bowden II</a></li>
      </ul>
    </section>
    <section>
      <h2>Get in touch</h2>
      <ul>
        <li>e-mail: <a href="mailto:philshem@pm.me">philshem@pm.me</a></li>
      </ul>
    </section>
    <section>
      <h2>Credits</h2>
      <ul>
        <li>Web-dev: <a href="http://tunyk.com" {...ext}>Mykola Tunyk</a></li>
        <li>Data: <a href="https://scrippsco2.ucsd.edu" {...ext}>Scripps CO<sub>2</sub> Program</a>, <a href="https://globalcarbonbudget.org" {...ext}>Global Carbon Budget</a>, <a href="https://creativecommons.org/licenses/by/4.0/" {...ext}>CC BY 4.0</a></li>
        <li>Illustration: <a href="http://fiverr.com/myanes" {...ext}>Marco Yanes</a></li>
        <li>Logo: <a href="https://thenounproject.com/chulvi" {...ext}>Alfonso López-Sanz</a></li>
      </ul>
    </section>
  </div>
)
