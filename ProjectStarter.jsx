// Function to create the Main Composition and handle video placement
function createMainComp(hookVideo, bodyVideo, logo01, logo02, logo03, effectsComp) {
    var hook = app.project.importFile(new ImportOptions(File(hookVideo)));
    var body = app.project.importFile(new ImportOptions(File(bodyVideo)));

    // Create Compositions for hook and body
    var hookComp = app.project.items.addComp('Hook Composition', hook.width, hook.height, 1, hook.duration, hook.frameRate);
    var bodyComp = app.project.items.addComp('Body Composition', body.width, body.height, 1, body.duration, body.frameRate);
    
    // Place hook and body videos in their respective compositions
    hookComp.layers.add(hook);
    bodyComp.layers.add(body);

    // Create Main Composition
    var mainCompLength = body.duration + 7; // Add buffer time
    var mainComp = app.project.items.addComp('Main Composition', hook.width, hook.height, 1, mainCompLength, hook.frameRate);

    // Freeze Frame on Body (last 1 second)
    var freezeFrameLayer = bodyComp.layers.add(body);
    var freezeFrameEnd = bodyComp.duration - 1;
    freezeFrameLayer.inPoint = freezeFrameEnd;
    freezeFrameLayer.outPoint = freezeFrameEnd + 6; // Stretch freeze frame to 6 seconds
    
    // Add logo_01 and Stretch to freeze frame
    var logo01Layer = mainComp.layers.add(logo01);
    logo01Layer.inPoint = 0;
    logo01Layer.outPoint = freezeFrameEnd;

    // Add logo_02 and Stretch to 4 seconds
    var logo02Layer = mainComp.layers.add(logo02);
    logo02Layer.inPoint = freezeFrameEnd;
    logo02Layer.outPoint = freezeFrameEnd + 4;

    // Add logo_03 and Stretch to 4 seconds
    var logo03Layer = mainComp.layers.add(logo03);
    logo03Layer.inPoint = freezeFrameEnd + 4;
    logo03Layer.outPoint = freezeFrameEnd + 8;

    // Add Image (after logo_03) and Stretch to 2 seconds
    var imageLayer = mainComp.layers.add(File(imagePath)); // Replace `imagePath` with your file
    imageLayer.inPoint = freezeFrameEnd + 8;
    imageLayer.outPoint = freezeFrameEnd + 10;

    // Add effects comp on top of everything
    var effectsLayer = mainComp.layers.add(effectsComp);
    effectsLayer.inPoint = 0;
    effectsLayer.outPoint = mainComp.duration;

    // Adjust Main Composition Duration
    mainComp.duration = mainCompLength;
}

// Create UI Palette
function createUI() {
    var win = new Window('palette', 'Automated Video Editor', undefined, {resizeable: true});

    // Hook and Body Video Paths
    win.hookVideoGroup = win.add('group', undefined, 'Hook and Body Video');
    win.hookVideoGroup.orientation = 'row';
    win.hookVideoGroup.add('statictext', undefined, 'Hook Video:');
    win.hookVideoGroup.hookVideoPath = win.hookVideoGroup.add('edittext', [0, 0, 300, 20], '');
    win.hookVideoGroup.add('button', undefined, 'Browse').onClick = function() {
        var hookVideoFile = File.openDialog('Select Hook Video');
        if (hookVideoFile) {
            win.hookVideoGroup.hookVideoPath.text = hookVideoFile.fsName;
        }
    };

    win.hookVideoGroup.add('statictext', undefined, 'Body Video:');
    win.hookVideoGroup.bodyVideoPath = win.hookVideoGroup.add('edittext', [0, 0, 300, 20], '');
    win.hookVideoGroup.add('button', undefined, 'Browse').onClick = function() {
        var bodyVideoFile = File.openDialog('Select Body Video');
        if (bodyVideoFile) {
            win.hookVideoGroup.bodyVideoPath.text = bodyVideoFile.fsName;
        }
    };

    // Logos and Effects Comp Fields
    win.logoGroup = win.add('group', undefined, 'Logos and Effects');
    win.logoGroup.orientation = 'column';

    win.logoGroup.add('statictext', undefined, 'Logo 01 Composition:');
    win.logoGroup.logo01Path = win.logoGroup.add('edittext', [0, 0, 300, 20], '');
    win.logoGroup.add('button', undefined, 'Browse').onClick = function() {
        var logo01File = File.openDialog('Select Logo 01 Composition');
        if (logo01File) {
            win.logoGroup.logo01Path.text = logo01File.fsName;
        }
    };

    win.logoGroup.add('statictext', undefined, 'Logo 02 Composition:');
    win.logoGroup.logo02Path = win.logoGroup.add('edittext', [0, 0, 300, 20], '');
    win.logoGroup.add('button', undefined, 'Browse').onClick = function() {
        var logo02File = File.openDialog('Select Logo 02 Composition');
        if (logo02File) {
            win.logoGroup.logo02Path.text = logo02File.fsName;
        }
    };

    win.logoGroup.add('statictext', undefined, 'Logo 03 Composition:');
    win.logoGroup.logo03Path = win.logoGroup.add('edittext', [0, 0, 300, 20], '');
    win.logoGroup.add('button', undefined, 'Browse').onClick = function() {
        var logo03File = File.openDialog('Select Logo 03 Composition');
        if (logo03File) {
            win.logoGroup.logo03Path.text = logo03File.fsName;
        }
    };

    win.logoGroup.add('statictext', undefined, 'Effects Composition:');
    win.logoGroup.effectsCompPath = win.logoGroup.add('edittext', [0, 0, 300, 20], '');
    win.logoGroup.add('button', undefined, 'Browse').onClick = function() {
        var effectsCompFile = File.openDialog('Select Effects Composition');
        if (effectsCompFile) {
            win.logoGroup.effectsCompPath.text = effectsCompFile.fsName;
        }
    };

    // Create Button to Run Script
    win.runButton = win.add('button', undefined, 'Create Main Comp');
    win.runButton.onClick = function() {
        var hookVideo = win.hookVideoGroup.hookVideoPath.text;
        var bodyVideo = win.hookVideoGroup.bodyVideoPath.text;
        var logo01 = File(win.logoGroup.logo01Path.text);
        var logo02 = File(win.logoGroup.logo02Path.text);
        var logo03 = File(win.logoGroup.logo03Path.text);
        var effectsComp = File(win.logoGroup.effectsCompPath.text);

        if (hookVideo && bodyVideo && logo01 && logo02 && logo03 && effectsComp) {
            createMainComp(hookVideo, bodyVideo, logo01, logo02, logo03, effectsComp);
        } else {
            alert('Please fill out all fields before proceeding.');
        }
    };

    win.center();
    win.show();
}

// Run the script to create the UI and execute logic
createUI();
