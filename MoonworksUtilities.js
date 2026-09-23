// MOONWORKS KEYBINDS MOD BEGIN
var mod = {};

mod = {
    rebindAction: function(actionId) {
        var mod = this;
        var action = mod.actions[actionId];

        mod.chosenKey = action.key;
        mod.isChoosingKey = 1;

        Game.Prompt('<noClose><id moonworksUtilChooseKeyPrompt><h3>Press a key</h3>'+
            '<div class="block">'+
                tinyIcon([1,6])+
                '<div class="line"></div>'+
                'Press a key to rebind '+action.name+'.'+
            '</div>'+
            '<div class="block">'+
                'Current key:'+
                '<div id="moonworksUtilChooseKeyBox"></div>'+
            '</div>'+
            '</div>',
            [['Confirm',0,'float:left'],['Cancel',0,'float:right']],
            function() {
               var box = l('moonworksUtilChooseKeyBox');
               if (box) {
                    box.innerHTML = String.fromCharCode(mod.chosenKey);
               };
            }
        );

        l('promptOption0').addEventListener('click',function(){
            action.key = mod.chosenKey;
            mod.isChoosingKey = 0;
            Game.ClosePrompt();
            Game.UpdateMenu();
        });

        Game.UpdatePrompt();

		PlaySound('snd/toneTick.mp3');
    },
    init:function(){
        var mod = this;

        mod.modString = `Game.mods['MoonworksUtilities']`;
        mod.version = 1.1;
        mod.isChoosingKey = 0;
        mod.chosenKey = 0;

        mod.bannedKeys = [9, 13, 16, 17]; // Esc, Enter, Shift, Ctrl
        mod.pressedKeys = [];

        mod.actions = {
            'toggleBuyMode': {
                key: 68, // D
                name: 'toggle buy/sell mode',
                down: function() {
                    if (Game.buyMode==1) {
                        Game.storeBulkButton(1);
                    } else {
                        Game.storeBulkButton(0);
                    };
                },
            },
            'bulkBuyAll': {
                key: 65, // A
                name: 'toggle buy/sell highest amount',
                down: function() {
                    if (Game.buyBulk==1) {
                        Game.storeBulkButton(5);
                    } else {
                        Game.buyBulk = 1;
                        Game.storeBulkButton(-1);
                    };
                }
            },
            'buyCheapestUpgrade': {
                key: 76, // L
                name: 'buy cheapest upgrade',
                extraDesc: '; hold shift with Inspired Checklist purchased to buy all upgrades',
                down: function() {
                    if (Game.keys[16] && Game.Has('Inspired checklist')) { // Holding shift and has buy-all upgrade, then buy all
                        Game.storeBuyAll();
                    } else {
                        var cheapestCost = Math.pow(1000000, 1000000);
                        var cheapest = 0;
                        for (var i in Game.UpgradesInStore)
                        {
                            var me=Game.UpgradesInStore[i];

                            if (!me.isVaulted() && me.pool!='toggle' && me.pool!='tech' && me.getPrice() < cheapestCost) {
                                cheapestCost = me.getPrice();
                                cheapest = me;
                            };
                        };
                        if (cheapest) cheapest.buy(1);
                    };
                }
            },
            'click': {
                key: 67, // C
                name: 'click cookie',
                down: function(){
                    Game.BigCookieState = 1;
                    Game.ClickCookie();
                },
                up: function(){
                    Game.BigCookieState = 0;
                }
            },
            'Cursor': {
                key: 49, // 1 ...
            },
            'Grandma': {
                key: 50,
            },
            'Farm': {
                key: 51,
            },
            'Mine': {
                key: 52,
            },
            'Factory': {
                key: 53,
            },
            'Bank': {
                key: 54,
            },
            'Temple': {
                key: 55,
            },
            'Wizard tower': {
                key: 56,
            },
            'Shipment': {
                key: 57,
            },
            'Alchemy lab': {
                key: 48, // ... 0
            },
            'Portal': {
                key: 81, // q ...
            },
            'Time machine': {
                key: 87,
            },
            'Antimatter condenser': {
                key: 69,
            },
            'Prism': {
                key: 82,
            },
            'Chancemaker': {
                key: 84,
            },
            'Fractal engine': {
                key: 89,
            },
            'Javascript console': {
                key: 85,
            },
            'Idleverse': {
                key: 73,
            },
            'Cortex baker': {
                key: 79,
            },
            'You': {
                key: 80, // ... p
            },
        }
        // Make down actions for shopping each building
        for (var i in Game.Objects) {
            mod.actions[i].down = function(n) {
                Game.Objects[n].buy();
            };
            mod.actions[i].name = 'buy/sell ' + i;
        };

        // Set default key for all actions
        for (var i in mod.actions) {
            mod.actions[i].default = mod.actions[i].key;
        };
        
        // Inject code

        Game.UpdateMenu = new Function('return ' + Game.UpdateMenu.toString().replace(
            `str+='<div style="height:128px;"></div>';`,
            `str+='<div class="block" style="padding:0px;margin:8px 4px;margin-top:5px;">'+
                '<div class="subsection" style="padding:0px;">'+
                    '<div class="title">Rebinding</div>';
                        str+='<div class="listing"><a id="moonworksUtilResetKeybinds" class="option smallFancyButton">Reset all keybinds to default</a></div>';
                        for (var i in mod.actions) {
                            var action = mod.actions[i];
                            var desc = 'current key: '+ String.fromCharCode(action.key) +(action.extraDesc?action.extraDesc:'');
                            str+='<div class="listing"><a id="moonworksUtilAction'+i+'" class="option smallFancyButton">Rebind '+action.name+'</a><label>('+desc+')</label></div>';
                        };
                    str+='</div>'+
                '</div>'+
            '</div>';
            str+='<div style="height:128px;"></div>';
            
            `.replaceAll('mod', mod.modString))
        )();

        Game.UpdateMenu = new Function('return ' + Game.UpdateMenu.toString().replace(
            `l('menu').innerHTML=str;`,
            `l('menu').innerHTML=str;
            if (Game.onMenu=='prefs') {
                AddEvent(l('moonworksUtilResetKeybinds'),'mousedown',function(){return function(e){if (e.button==0){for (var i in mod.actions) {mod.actions[i].key = mod.actions[i].default;};Game.UpdateMenu();}}}());
                
                for (var i in mod.actions) {
                    AddEvent(l('moonworksUtilAction'+i),'mousedown',function(what){return function(e){if (e.button==0){mod.rebindAction(what);}}}(i));
                };
            };`.replaceAll('mod', mod.modString)
            )
        )();

        // Key down / up events
        AddEvent(window,'keyup',function(e){
            if (!mod.bannedKeys.includes(e.keyCode) && mod.pressedKeys[e.keyCode] && !mod.isChoosingKey) {
                mod.pressedKeys[e.keyCode] = 0;
                for (var i in mod.actions) {
                    if (mod.actions[i].key == e.keyCode && mod.actions[i].up) {
                        mod.actions[i].up(i);
                    };
                };
            };
		});
		AddEvent(window,'keydown',function(e){
            if (!mod.bannedKeys.includes(e.keyCode)) {
                if (mod.isChoosingKey) {
                    mod.chosenKey = e.keyCode;
                    Game.UpdatePrompt();
                } else {
                    if (!mod.pressedKeys[e.keyCode]) {
                        mod.pressedKeys[e.keyCode] = 1;
                        for (var i in mod.actions) {
                            if (mod.actions[i].key == e.keyCode && mod.actions[i].down) {
                                mod.actions[i].down(i);
                            };
                        };
                    };
                };
            };
		});

        setTimeout(function() {
            Game.Notify('Loaded Moonwork\'s Utilities!', "Adds more keybinds for basic functions, check options for info.<br>Version: "+mod.version, [1, 6]);
        }, 1600);
        Game.UpdateMenu();
    },
    save:function(){
        var mod = this;
        //note: we use stringified JSON for ease and clarity but you could store any type of string
        var str = '';
        str+=mod.version+';';
        str+='|';
        for (var i in mod.actions) {
            str+=mod.actions[i].key+';';
        };

        console.log(str);

        return str;
    },
    load:function(str){
        var mod = this;
        var data = str;
        console.log(data);

        setTimeout(function() {
            var spl = data.split('|')[0]; // general
            var spl2 = spl.split(';')
            var version = spl2[0]
            spl = data.split('|')[1];
            spl2 = spl.split(';')
            var di = 0;
            for (var i in mod.actions) {
                mod.actions[i].key = spl2[di++];
            };
            
            Game.UpdateMenu();
        }, 1500);
    },
}

Game.registerMod('MoonworksUtilities',mod);
var mod = 0;