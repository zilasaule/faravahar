import imgBG from "../assets/750-625.png"


type Props = {
};

const Ground = ({}: Props) => {
    return ( 
   
        <div className="max-h-[625px] max-w-[750px] z-0">
            <img  src={imgBG}  />

        </div>

   
    );

};


export default Ground;