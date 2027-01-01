// Shared by the local review server and the standalone site before publication.
function emptyBoard(game){
  return {
    game,phase:'rating',published:false,staticEmpty:true,
    ratings:[],groups:{ch:[],md:[],pg:[]},finals:[],extras:[],nonParticipants:[]
  };
}
if(typeof module!=='undefined')module.exports=emptyBoard;
else window.gpcEmptyBoard=emptyBoard;
