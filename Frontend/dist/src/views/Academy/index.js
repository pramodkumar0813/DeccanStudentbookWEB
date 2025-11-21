import React from "react";
import { useParams } from "react-router-dom";
import { Col } from "reactstrap";
import Subjects from "./Subjects";
import GeneralContentVideos from "./GeneralContentVideos";

const Academy = () => {
  const { id } = useParams(); // Get dynamic id from route

  return (
    <Col>
      {id === "0" ? (
        <Subjects />
      ) : (
        <GeneralContentVideos categoryId={id} />
      )}
    </Col>
  );
};

export default Academy;
