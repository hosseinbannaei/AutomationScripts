// Function to import After Effects project
function importAEProject(filePath) {
    var projectFile = new File(filePath);
    if (projectFile.exists) {
        app.open(projectFile);
        return app.project;
    } else {
        alert("The selected After Effects project does not exist.");
        return null;
    }
}

// Function to find compositions in the project
function findCompByName(compName) {
    for (var i = 1; i <= app.project.numItems; i++) {
        if (app.project.item(i) instanceof CompItem && app.project.item(i).name === compName) {
            return app.project.item(i);
        }
    }
    return null;
}


// Function to create the main composition and handle video placement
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
    var mainCompLength = hook.duration + body.duration + 7; // Add buffer time
    var mainComp = app.project.items.addComp('Main Composition', hook.width, hook.height, 1, mainCompLength, hook.frameRate);

    // Add Compoistions to the Main Composition
    var hookCompLayer = mainComp.layers.add(hookComp);
    var bodyCompLayer = mainComp.layers.add(bodyComp);
    bodyCompLayer.inPoint = hookComp.duration;

    var freezeFrameLayer = mainComp.layers.add(bodyComp);

    // Ensure freezeFrameLayer is an AVLayer before proceeding
    if (freezeFrameLayer instanceof AVLayer) {
        // 1. Get the last 15 frames
        var fifteenFramesAgo = freezeFrameLayer.outPoint - (15 * freezeFrameLayer.frameDuration);
        freezeFrameLayer.inPoint = fifteenFramesAgo;

        // 2. Enable time remapping on the first frame (which is now the start of the 15 frames)
        if (!freezeFrameLayer.timeRemapEnabled) {
            freezeFrameLayer.timeRemapEnabled = true;
        }

        var timeRemapProperty = freezeFrameLayer.timeRemap;

        // Ensure there's at least one keyframe for time remapping
        if (timeRemapProperty.numKeys < 1) {
            timeRemapProperty.setValueAtTime(freezeFrameLayer.inPoint, freezeFrameLayer.inPoint);
        }
        
        // 3. Stretch it to 6 seconds
        freezeFrameLayer.outPoint = freezeFrameLayer.inPoint + 6;

        // Optional: Adjust the last keyframe of time remapping to match the new duration
        if (timeRemapProperty.numKeys > 0) {
            var lastTimeRemapKeyIndex = timeRemapProperty.numKeys;
            timeRemapProperty.setValueAtKey(lastTimeRemapKeyIndex, freezeFrameLayer.outPoint - freezeFrameLayer.inPoint);
        }
    } else {
        alert("The 'freezeFrameLayer' is not an AVLayer and cannot be time remapped.");
    }
    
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

    // Import Project Checkbox
    win.importReqCheckbox = win.add('checkbox', undefined, 'Import After Effects Project');
    win.importReqCheckbox.value = true;
    win.importReqCheckbox.onClick = function() {
        if (win.importReqCheckbox.value) {
            win.projectFileInput.enabled = false;
            win.projectFileInput.text = '';
        } else {
            win.projectFileInput.enabled = true;
        }
    };

    // Project File Path
    win.projectFileGroup = win.add('group', undefined, 'Project File');
    win.projectFileGroup.orientation = 'row';
    win.projectFileGroup.add('statictext', undefined, 'Project Template:');
    win.projectFileInput = win.projectFileGroup.add('edittext', [0, 0, 300, 20], '');
    win.projectFileInput.enabled = false;
    win.projectFileGroup.add('button', undefined, 'Browse').onClick = function() {
        var projectFile = File.openDialog('Select After Effects Project');
        if (projectFile) {
            win.projectFileInput.text = projectFile.fsName;
        }
    };

    // Create Button to Run Script
    win.runButton = win.add('button', undefined, 'Create Main Comp');
    win.runButton.onClick = function() {
        var hookVideo = win.hookVideoGroup.hookVideoPath.text;
        var bodyVideo = win.hookVideoGroup.bodyVideoPath.text;
        var projectFilePath = win.projectFileInput.text;
        
        var logo01Comp = null;
        var logo02Comp = null;
        var logo03Comp = null;
        var effectsComp = null;

        if (win.importReqCheckbox.value) {
            if (projectFilePath) {
                var project = importAEProject(projectFilePath);
                if (project) {
                    logo01Comp = findCompByName("Logo_01");
                    logo02Comp = findCompByName("Logo_02");
                    logo03Comp = findCompByName("Logo_03");
                    effectsComp = findCompByName("EffectsComp");
                }
            }
        } else {
            var projectName = win.projectFileInput.text;
            if (projectName) {
                var project = app.project;  // Assuming the current project is already open
                logo01Comp = findCompByName("Logo_01");
                logo02Comp = findCompByName("Logo_02");
                logo03Comp = findCompByName("Logo_03");
                effectsComp = findCompByName("EffectsComp");
            }
        }

        var missing = [];

        if (!hookVideo)   missing.push("Hook Video path");
        if (!bodyVideo)   missing.push("Body Video path");
        if (!logo01Comp)  missing.push("Logo 01 composition");
        if (!logo02Comp)  missing.push("Logo 02 composition");
        if (!logo03Comp)  missing.push("Logo 03 composition");
        if (!effectsComp) missing.push("Effects composition");

        if (missing.length > 0) {
            // Show all missing items in an alert
            alert("Missing the following:\n" + missing.join("\n"));
            
            // Also write to console for persistent debugging
            $.writeln("DEBUG - Missing items: " + missing.join(", "));
        } else {
            createMainComp(hookVideo, bodyVideo, logo01Comp, logo02Comp, logo03Comp, effectsComp);
        }
    };

    win.center();
    win.show();
}

// Run the script to create the UI and execute logic
createUI();
