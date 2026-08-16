import ButtonStart from './buttonStart';
import './tileLevel.css';

function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="start-screen">
      <div className="start-screen-content">
        <div className="button-start-centered">
          <ButtonStart onStart={onStart} />
        </div>
      </div>
    </div>
  );
}

export default StartScreen;
