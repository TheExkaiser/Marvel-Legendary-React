import { useState } from "react";
import "./DevNoticePopup.css";

export default function DevNoticePopup() {
  const [open, setOpen] = useState(true);

  if (!open) return null;

  return (
    <div className="dev-notice-overlay" onClick={() => setOpen(false)}>
      <div className="dev-notice-box">
        <h2>Work in progress</h2>
        <p>
          This game is currently under development. It has been tested and works
          correctly on PC at Full HD resolution. Other devices and resolutions
          may not work properly.
        </p>
        <p className="dev-notice-implemented">Implemented and mostly tested:</p>
        <div className="dev-notice-sets">
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/core_set.png`} alt="" />
            <strong>Core Set</strong>
          </div>
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/dark_city.png`} alt="" />
            <strong>Dark City</strong>
          </div>
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/fantastic_four.png`} alt="" />
            <strong>Fantastic Four</strong>
          </div>
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/paint_the_town_red.png`} alt="" />
            <strong>Paint the Town Red</strong>
          </div>
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/guardians_of_the_galaxy.png`} alt="" />
            <strong>Guardians of the Galaxy</strong>
          </div>
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/secret_wars_vol_1.png`} alt="" />
            <strong>Secret Wars Volume 1</strong>
          </div>
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/secret_wars_vol_2.png`} alt="" />
            <strong>Secret Wars Volume 2</strong>
          </div>
          <div className="dev-notice-set">
            <img src={`${import.meta.env.BASE_URL}icons/sets/secret_wars_vol_1.png`} alt="" />
            <img src={`${import.meta.env.BASE_URL}icons/sets/secret_wars_vol_2.png`} alt="" />
            <strong>Secret Wars Vol. 1 + 2</strong>
          </div>
        </div>
        <p>Minor undiscovered bugs may still occur.</p>
        <p className="dev-notice-hint">Click anywhere to close</p>
      </div>
    </div>
  );
}
