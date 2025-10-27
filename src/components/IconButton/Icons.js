import { useNavigate } from "react-router-dom";
import bedImg from "../Icon/BedIcon.png";
import deskImg from "../Icon/TableIcon.png";
import chairImg from "../Icon/ChairIcon.png";
import sofaImg from "../Icon/SofaIcon.png";
import interiorImg from "../Icon/InteriorIcon.png";

const IconItem = ({ image, label, onClick }) => {
  const containerStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    cursor: "pointer",
    margin: "20px",
  };

  const imageStyle = {
    width: "100px",
    height: "100px",
    objectFit: "cover",
    marginBottom: "8px",
  };

  const labelStyle = {
    fontSize: "16px",
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
  };

  return (
    <div style={containerStyle} onClick={onClick}>
      <img src={image} alt={label} style={imageStyle} />
      <div style={labelStyle}>{label}</div>
    </div>
  );
};

const Icons = () => {
  const navigate = useNavigate();

  const handleClick = (label) => {
    navigate(`/subpage_1?keyword=${encodeURIComponent(label)}`);
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap" }}>
      <IconItem image={bedImg} label="침대" onClick={() => handleClick("침대")} />
      <IconItem image={deskImg} label="책상" onClick={() => handleClick("책상")} />
      <IconItem image={chairImg} label="의자" onClick={() => handleClick("의자")} />
      <IconItem image={sofaImg} label="소파" onClick={() => handleClick("소파")} />
      <IconItem image={interiorImg} label="기타" onClick={() => handleClick("기타")} />
    </div>
  );
};

export default Icons;
