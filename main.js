const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class GameState
{
    constructor(window, context, boardSize)
    {
        this.window = window;
        this.context = context;

        this.boardSize = boardSize;
        this.board = new Array(boardSize[0] * boardSize[1]);
        this.cellSize = [Math.floor(this.window.width/this.boardSize[0]), Math.floor(this.window.height/this.boardSize[1])];

        this.snakeHistory = [[Math.floor(boardSize[0]/2), 0]];
        this.snakeLength = 1;
        this.snakeDirection = 'd';

        this.fruitPosition = [0, Math.floor(boardSize[1]/2)];

        this.draw();
    }

    draw()
    {
        this.context.clearRect(0, 0, this.window.width, this.window.height);

        this.context.fillStyle = "green";
        this.snakeHistory.forEach((position) =>
        {
            this.context.fillRect(this.cellSize[0] * position[0], this.cellSize[1] * position[1], this.cellSize[0], this.cellSize[1]);
        });
        this.context.fillStyle = "red";
        this.context.fillRect(this.cellSize[0] * this.fruitPosition[0], this.cellSize[1] * this.fruitPosition[1], this.cellSize[0], this.cellSize[1]);

    }
    
    update()
    {
        let lastPosition = this.snakeHistory[this.snakeHistory.length-1];
        let delta = [0,0];

        switch (this.snakeDirection)
        {
            case "w":
                delta[1]--;
                break;
            case "a":
                delta[0]--;
                break;
            case "s":
                delta[1]++;
                break;
            case "d":
                delta[0]++;
                break;
        }

        this.snakeHistory.push([lastPosition[0] + delta[0], lastPosition[1] + delta[1]]);
        
        let latestPosition = this.snakeHistory[this.snakeHistory.length-1];

        if (latestPosition[0] < 0 || 
            latestPosition[0] >= this.boardSize[0] ||
            latestPosition[1] < 0 ||
            latestPosition[1] >= this.boardSize[1]
        )
        {
            this.resetBoard();
            this.draw();
            return;
        }

        this.snakeHistory.slice(0,-1).forEach((snakeBody =>
        {
            if (snakeBody[0] == latestPosition[0] &&
                snakeBody[1] == latestPosition[1]
            )
            {
                this.resetBoard();
                this.draw();
                return;
            }
        }))

        if (this.fruitPosition[0] === latestPosition[0] && this.fruitPosition[1] === latestPosition[1])
        {
            this.snakeLength++;
            console.log(500 * 1/Math.pow(this.snakeLength,1/8));
            let conflicted = true;
            while (conflicted)
            {
                this.fruitPosition[0] = Math.floor(Math.random() * this.boardSize[0]);
                this.fruitPosition[1] = Math.floor(Math.random() * this.boardSize[1]);
                
                conflicted = false;
                this.snakeHistory.forEach((snakeBody =>
                {
                    if (snakeBody[0] == this.fruitPosition[0] &&
                        snakeBody[1] == this.fruitPosition[1]
                    )
                    {
                        conflicted = true;
                    }
                }))

            }
            
        }
        while (this.snakeHistory.length > this.snakeLength)
            this.snakeHistory.shift();

        this.draw();
    }

    resetBoard()
    {
        this.board.fill(BLANK);

        this.snakeHistory = [[Math.floor(this.boardSize[0]/2), 0]];
        this.snakeLength = 1;

        this.fruitPosition = [0, this.boardSize[1]/2];

        this.board[2 * this.boardSize[0] + 0] = SNAKE
        this.board[0 * this.boardSize[0] + 2] = FRUIT;
    }

    async gameLoop()
    {
        while (true)
        {
            this.update();
            await sleep(500 * 1/Math.pow(this.snakeLength,1/8));
        }
        
    }
}

let canvas = document.querySelector('.snake-game');
canvas.width = 450;
canvas.height = 500;
let canvasContext = canvas.getContext("2d");
let gameBoardSize = [9,10]

const BLANK = 0;
const SNAKE = 1;
const FRUIT = 2;

const Game = new GameState(canvas, canvasContext, gameBoardSize);

document.addEventListener('keydown', (event) => {
    
    if (['w','a','s','d'].includes(event.key.toLowerCase()))
    {
        Game.snakeDirection = event.key.toLowerCase();
    }
});

Game.gameLoop();

