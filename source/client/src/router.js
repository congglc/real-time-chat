import { Route, Routes } from "react-router-dom";
import {  ROUTERS } from "./utils/router";
import ChatPage from "./pages/user/chat";
import MasterUserLayout from "./pages/user/theme/masterLayout";
import FriendsPage from "pages/user/friends";
import ProfilePage from "pages/user/profile";
import LoginPage from "pages/user/login";
import SignupPage from "pages/user/signup";
import CreateChatPage from "pages/user/chat/create_group";

const renderUserRouter = () => {
  const UserRouters = [
    {
      path: ROUTERS.USER.HOME,
      component: <LoginPage />,
    },
    {
      path: ROUTERS.USER.FRIENDS,
      component: <FriendsPage />,
    },
    {
      path: ROUTERS.USER.PROFILE,
      component: <ProfilePage />,
    },
    {
      path: ROUTERS.USER.CONVERSATION,
      component: <ChatPage />,
    },
    {
      path: ROUTERS.USER.SIGNUP,
      component: <SignupPage />,
    },
    {
      path: ROUTERS.USER.CREATE_CHAT,
      component: <CreateChatPage />,
    },
  ];
  return (
    <MasterUserLayout>
      <Routes>
        {UserRouters.map((item, key) => (
          <Route key={key} path={item.path} element={item.component} />
        ))}
      </Routes>
    </MasterUserLayout>
  );
};

const RouterCustom = () => {
  return renderUserRouter();
};

export default RouterCustom;
