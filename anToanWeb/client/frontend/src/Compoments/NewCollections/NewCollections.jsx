import { useContext } from "react";

import { AxiosContext } from "../../Context/AxiosContext";
import Item from "../Item/Item";

import "./NewCollections.css";
const NewCollections = () => {
  const { newCollection } = useContext(AxiosContext);

  return (
    <div className="new-collections">
      <h1>NEW COLLECTIONS</h1>
      <hr />
      <div className="collections">
        {newCollection.map((item) => {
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

export default NewCollections;
