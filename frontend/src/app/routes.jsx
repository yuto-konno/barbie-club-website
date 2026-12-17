import App from "./App";
import Home from "../pages/Home/Home";

const routes = [
  {
    path: "/",
    element: <App />,
    children: [{ index: true, element: <Home /> }],
  },
];

export default routes;
