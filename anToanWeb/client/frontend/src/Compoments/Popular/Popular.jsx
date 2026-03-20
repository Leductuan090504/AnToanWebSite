import { useContext } from "react";

import { AxiosContext } from "../../Context/AxiosContext";
import Item from "../Item/Item";

import "./Popular.css";
const Popular = () => {
  const { popularProducts } = useContext(AxiosContext);

  return (
    <div className="popular">
      <h1>POPULAR IN WOMEN</h1>
      <hr />
      <div className="popular-item">
        {popularProducts.map((item) => {
          return (
            <Item
              key={item.id}
              id={item.id}
              name={item.name}
              image={item.image}
              new_price={item.new_price}
              old_price={item.old_price}
            />
          );
        })}
      </div>
    </div>
  );
};

export default Popular;
