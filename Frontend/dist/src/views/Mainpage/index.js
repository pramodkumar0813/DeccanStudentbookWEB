// import { Col } from "reactstrap"
// import HeroBanner from "./components/HeroBanner"
// import SwiperBook from "../pages/authentication/SwiperBook"
// import CategoryCards from "./components/CategoryCards"
// // import FAQSection from "./components/FAQsection"
// const MainPage = () => {
// return (
//   <Col>
//   <HeroBanner/>
//   <SwiperBook/>
//   <CategoryCards/>
//   {/* <FAQSection/> */}
//   </Col>
// )
// }

// export default MainPage

import { Row, Col } from "reactstrap";
import HeroBanner from "./components/HeroBanner";
import SwiperBook from "../pages/authentication/SwiperBook";
import CategoryCards from "./components/CategoryCards";
import { Fragment } from "react";
// import FAQSection from "./components/FAQsection"

const MainPage = () => {
  return (
    <Fragment>
      <Row>
        <Col xs="12">
          <HeroBanner />
        </Col>
      </Row>
      <Row>
        <Col xs="12">
          <SwiperBook />
        </Col>
      </Row>
      <Row>
        <Col xs="12">
          <CategoryCards />
        </Col>
      </Row>
      {/* <Row>
        <Col xs="12">
          <FAQSection />
        </Col>
      </Row> */}
    </Fragment>
  );
};

export default MainPage;
