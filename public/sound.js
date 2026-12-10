document.addEventListener("DOMContentLoaded", function() {
    function playSound(soundPath) {
      const audio = new Audio(soundPath);
      audio.play();
    }

    const buttons = document.querySelectorAll('.menu-button, a.btn, button.btn, .index-daily a, .index-emotion a, .index-life a, .cloud-btn');
    
    buttons.forEach(button => {
      button.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (this.id === 'letsGoButton') {
            playSound('sounds/ring.mp3');
        }
        else {
            playSound('sounds/mouse_click.mp3');
        }
        
        setTimeout(() => {
            const anchor = this.closest('a');
            if (anchor) {
                window.location.href = anchor.href;
            }
        }, 400);
      });
    });
  });
  