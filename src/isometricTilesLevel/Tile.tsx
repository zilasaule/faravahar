
interface tileProps {
src:string | undefined, 
x:number , 
y:number, 
z:number
}



function Tile ({src, x, y, z}: tileProps){
    return <img
    src={src}
    className="tile"
    style={{left: `${x}%`, top:`${y}%`, zIndex: z}}
    />
}

export default Tile;