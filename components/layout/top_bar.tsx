"use client";

import { useState } from "react";
import TopBarLeft from "./top_bar_left";
import TopBarRight from "./top_bar_right";
import "./top_bar.css";

import LoginDialog from "../auth/login/login_dialogue";

export default function TopBar() {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
      <header className="top_bar">
        <div className="top_bar__inner">
          <TopBarLeft />
          <div className="top_bar__center" />
          <TopBarRight onProfileClick={() => setLoginOpen(true)} />
        </div>
      </header>

      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}
